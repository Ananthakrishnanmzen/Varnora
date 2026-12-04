import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

const ROSTER_STORAGE_KEY = 'varnora_2026_certificate_rosters_v1'
const TABLE_NAME = 'certificate_rosters'

function readLocalRosters() {
  try {
    const raw = window.localStorage.getItem(ROSTER_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch {
    // ignore storage errors
  }
  return {}
}

function writeLocalRosters(rosters) {
  try {
    window.localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(rosters))
  } catch {
    // ignore quota errors
  }
}

function sanitizeNames(names) {
  if (!Array.isArray(names)) return []
  return names.map((n) => String(n || '').trim()).filter(Boolean)
}

/**
 * Syncs Certificate-Only member rosters with the separate `public.certificate_rosters`
 * Supabase table (with Realtime subscription + localStorage fallback).
 * Strictly isolated from `public.event_results` — never modifies scores or display board names.
 */
export function useCertificateRosters(enabled = false) {
  const [rosters, setRosters] = useState(readLocalRosters)
  const [rosterSyncMode, setRosterSyncMode] = useState(
    isSupabaseConfigured ? 'connecting' : 'local',
  ) // 'realtime' | 'connecting' | 'local'
  const [rosterSyncError, setRosterSyncError] = useState('')
  const [savingResultId, setSavingResultId] = useState(null)

  useEffect(() => {
    if (!enabled) return

    if (!isSupabaseConfigured || !supabase) {
      setRosterSyncMode('local')
      const onStorage = (e) => {
        if (e.key === ROSTER_STORAGE_KEY && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue)
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              setRosters(parsed)
            }
          } catch {
            // ignore
          }
        }
      }
      window.addEventListener('storage', onStorage)
      return () => window.removeEventListener('storage', onStorage)
    }

    let cancelled = false
    let fetchFailed = false

    const fetchRosters = async () => {
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select('result_id, member_names')

      if (cancelled) return

      if (error) {
        fetchFailed = true
        setRosterSyncMode('local')
        setRosterSyncError(
          `Supabase table "certificate_rosters" not ready yet (${error.message}). Saving locally until supabase/certificate_rosters.sql is run.`,
        )
        setRosters(readLocalRosters())
        return
      }

      const map = {}
      for (const row of data || []) {
        const clean = sanitizeNames(row.member_names)
        if (row.result_id && clean.length > 0) {
          map[row.result_id] = clean
        }
      }
      setRosters(map)
      writeLocalRosters(map)
      setRosterSyncError('')
      setRosterSyncMode('realtime')
    }

    fetchRosters()

    const channel = supabase
      .channel('varnora-2026-certificate-rosters')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE_NAME },
        (payload) => {
          if (cancelled) return
          if (
            (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') &&
            payload.new?.result_id
          ) {
            const clean = sanitizeNames(payload.new.member_names)
            setRosters((prev) => {
              const next = { ...prev }
              if (clean.length > 0) {
                next[payload.new.result_id] = clean
              } else {
                delete next[payload.new.result_id]
              }
              writeLocalRosters(next)
              return next
            })
          } else if (payload.eventType === 'DELETE' && payload.old?.result_id) {
            setRosters((prev) => {
              const next = { ...prev }
              delete next[payload.old.result_id]
              writeLocalRosters(next)
              return next
            })
          }
        },
      )
      .subscribe((status) => {
        if (cancelled) return
        if (status === 'SUBSCRIBED' && !fetchFailed) {
          setRosterSyncMode('realtime')
        }
      })

    return () => {
      cancelled = true
      supabase.removeChannel(channel)
    }
  }, [enabled])

  const saveRoster = useCallback(
    async (resultId, names) => {
      const clean = sanitizeNames(names)
      if (!resultId || clean.length === 0) return false

      // Optimistic local update for zero-latency UI
      setRosters((prev) => {
        const next = { ...prev, [resultId]: clean }
        writeLocalRosters(next)
        return next
      })

      if (isSupabaseConfigured && supabase && rosterSyncMode !== 'local') {
        setSavingResultId(resultId)
        const { error } = await supabase.from(TABLE_NAME).upsert(
          {
            result_id: String(resultId),
            member_names: clean,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'result_id' },
        )
        setSavingResultId(null)

        if (error) {
          setRosterSyncError(
            `Saved locally, but Supabase sync failed (${error.message}). Run supabase/certificate_rosters.sql to enable DB save.`,
          )
          return false
        }
        setRosterSyncError('')
        return true
      }

      return true
    },
    [rosterSyncMode],
  )

  const resetRoster = useCallback(
    async (resultId) => {
      if (!resultId) return false

      setRosters((prev) => {
        const next = { ...prev }
        delete next[resultId]
        writeLocalRosters(next)
        return next
      })

      if (isSupabaseConfigured && supabase && rosterSyncMode !== 'local') {
        setSavingResultId(resultId)
        const { error } = await supabase
          .from(TABLE_NAME)
          .delete()
          .eq('result_id', String(resultId))
        setSavingResultId(null)

        if (error) {
          setRosterSyncError(`Reset locally, but Supabase delete failed (${error.message}).`)
          return false
        }
        setRosterSyncError('')
        return true
      }

      return true
    },
    [rosterSyncMode],
  )

  return {
    rosters,
    rosterSyncMode,
    rosterSyncError,
    savingResultId,
    saveRoster,
    resetRoster,
  }
}
