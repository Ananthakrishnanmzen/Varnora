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
          `Supabase table "certificate_rosters" not ready (${error.message}). Run supabase/certificate_rosters.sql to enable database saving.`,
        )
        setRosters(readLocalRosters())
        return
      }

      const map = {}
      for (const row of data || []) {
        const clean = sanitizeNames(row.member_names)
        if (row.result_id && clean.length > 0) {
          map[String(row.result_id)] = clean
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
            const key = String(payload.new.result_id)
            const clean = sanitizeNames(payload.new.member_names)
            setRosters((prev) => {
              const next = { ...prev }
              if (clean.length > 0) {
                next[key] = clean
              } else {
                delete next[key]
              }
              writeLocalRosters(next)
              return next
            })
          } else if (payload.eventType === 'DELETE' && payload.old?.result_id) {
            const key = String(payload.old.result_id)
            setRosters((prev) => {
              const next = { ...prev }
              delete next[key]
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

  const saveRoster = useCallback(async (resultId, names) => {
    const clean = sanitizeNames(names)
    const idStr = String(resultId || '')
    if (!idStr || clean.length === 0) {
      return { ok: false, mode: 'local', error: 'Invalid result ID or empty names.' }
    }

    // Optimistic local update for immediate UI feedback
    setRosters((prev) => {
      const next = { ...prev, [idStr]: clean }
      writeLocalRosters(next)
      return next
    })

    // Always attempt Supabase persistence when configured (recovers automatically once SQL grants/policies are applied)
    if (isSupabaseConfigured && supabase) {
      setSavingResultId(idStr)
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .upsert(
          {
            result_id: idStr,
            member_names: clean,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'result_id' },
        )
        .select('result_id, member_names')
        .single()
      setSavingResultId(null)

      if (error || !data) {
        const msg = error?.message || 'Database write did not return saved row.'
        setRosterSyncMode('local')
        setRosterSyncError(
          `Not saved to Supabase (${msg}). Run the GRANT + RLS policies in supabase/certificate_rosters.sql.`,
        )
        return { ok: false, mode: 'local', error: msg }
      }

      const verifiedNames = sanitizeNames(data.member_names)
      setRosters((prev) => {
        const next = { ...prev, [idStr]: verifiedNames }
        writeLocalRosters(next)
        return next
      })
      setRosterSyncError('')
      setRosterSyncMode('realtime')
      return { ok: true, mode: 'realtime', error: '' }
    }

    return { ok: true, mode: 'local', error: '' }
  }, [])

  const resetRoster = useCallback(async (resultId) => {
    const idStr = String(resultId || '')
    if (!idStr) return { ok: false, mode: 'local', error: 'Invalid result ID.' }

    setRosters((prev) => {
      const next = { ...prev }
      delete next[idStr]
      writeLocalRosters(next)
      return next
    })

    if (isSupabaseConfigured && supabase) {
      setSavingResultId(idStr)
      const { error } = await supabase
        .from(TABLE_NAME)
        .delete()
        .eq('result_id', idStr)
      setSavingResultId(null)

      if (error) {
        setRosterSyncError(`Supabase reset failed (${error.message}).`)
        return { ok: false, mode: 'local', error: error.message }
      }
      setRosterSyncError('')
      setRosterSyncMode('realtime')
      return { ok: true, mode: 'realtime', error: '' }
    }

    return { ok: true, mode: 'local', error: '' }
  }, [])

  return {
    rosters,
    rosterSyncMode,
    rosterSyncError,
    savingResultId,
    saveRoster,
    resetRoster,
  }
}
