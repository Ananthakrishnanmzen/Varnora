import { useState, useEffect, useCallback, useMemo } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'
import { OFFICIAL_OFFSTAGE_RESULTS } from '../data/festivalData'

const STORAGE_KEY = 'varnora_2026_santhigiri_results_v2'
const TABLE_NAME = 'event_results'

function makeDedupeKey(r) {
  return `${r.eventId}|${r.position}|${String(r.chestNumbers || '').trim().toLowerCase()}`
}

function mapRowFromDb(row) {
  return {
    id: row.id,
    eventId: row.event_id,
    eventName: row.event_name,
    category: row.category,
    position: row.position,
    department: row.department,
    participants: row.participants,
    chestNumbers: row.chest_numbers,
    score: Number(row.score) || 0,
    stage: row.stage,
    venue: row.venue,
    day: row.day,
    date: row.date,
    time: row.time,
    createdAt: row.created_at || new Date().toISOString(),
  }
}

function mapResultToDb(result) {
  return {
    event_id: result.eventId,
    event_name: result.eventName,
    category: result.category,
    position: result.position,
    department: result.department,
    participants: result.participants,
    chest_numbers: result.chestNumbers,
    score: Number(result.score) || 0,
    stage: result.stage,
    venue: result.venue,
    day: result.day,
    date: result.date,
    time: result.time,
  }
}

function readLocalResults() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // ignore storage errors
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(OFFICIAL_OFFSTAGE_RESULTS))
  } catch {
    // ignore quota errors
  }
  return OFFICIAL_OFFSTAGE_RESULTS
}

function writeLocalResults(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // ignore quota errors
  }
}

export function useFestivalResults() {
  const [results, setResults] = useState(() => (isSupabaseConfigured ? [] : readLocalResults()))
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [syncMode, setSyncMode] = useState(isSupabaseConfigured ? 'connecting' : 'local') // 'realtime' | 'connecting' | 'local'
  const [syncError, setSyncError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(() => new Date())

  // Load initial rows & subscribe to Supabase Postgres Changes when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      // Multi-tab local synchronization
      const onStorage = (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue)
            if (Array.isArray(parsed)) {
              setResults(parsed)
              setLastUpdated(new Date())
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

    const fetchInitial = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select('*')
        .order('created_at', { ascending: false })

      if (cancelled) return

      if (error) {
        setSyncError(`Supabase unavailable (${error.message}). Switched to local mode.`)
        setSyncMode('local')
        setResults(readLocalResults())
        setLoading(false)
        return
      }

      setResults((data || []).map(mapRowFromDb))
      setSyncError('')
      setLastUpdated(new Date())
      setLoading(false)
    }

    fetchInitial()

    const channel = supabase
      .channel('varnora-2026-event-results')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE_NAME },
        (payload) => {
          if (cancelled) return
          if (payload.eventType === 'INSERT' && payload.new) {
            const incoming = mapRowFromDb(payload.new)
            setResults((prev) => {
              if (prev.some((r) => r.id === incoming.id)) {
                return prev.map((r) => (r.id === incoming.id ? incoming : r))
              }
              return [incoming, ...prev]
            })
            setLastUpdated(new Date())
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = mapRowFromDb(payload.new)
            setResults((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
            setLastUpdated(new Date())
          } else if (payload.eventType === 'DELETE' && payload.old) {
            const deletedId = payload.old.id
            setResults((prev) => prev.filter((r) => r.id !== deletedId))
            setLastUpdated(new Date())
          }
        },
      )
      .subscribe((status) => {
        if (cancelled) return
        if (status === 'SUBSCRIBED') {
          setSyncMode('realtime')
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setSyncMode((prev) => (prev === 'realtime' ? 'realtime' : 'local'))
        }
      })

    return () => {
      cancelled = true
      supabase.removeChannel(channel)
    }
  }, [])

  const addResult = useCallback(
    async (payload) => {
      if (isSupabaseConfigured && supabase && syncMode !== 'local') {
        const { data, error } = await supabase
          .from(TABLE_NAME)
          .insert([mapResultToDb(payload)])
          .select()
          .single()
        if (error) {
          throw new Error(error.message)
        }
        const inserted = mapRowFromDb(data)
        setResults((prev) =>
          prev.some((r) => r.id === inserted.id) ? prev : [inserted, ...prev],
        )
        setLastUpdated(new Date())
        return inserted
      }

      const localItem = {
        ...payload,
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `res-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        score: Number(payload.score) || 0,
        createdAt: new Date().toISOString(),
      }

      setResults((prev) => {
        const next = [localItem, ...prev]
        writeLocalResults(next)
        return next
      })
      setLastUpdated(new Date())
      return localItem
    },
    [syncMode],
  )

  const updateResult = useCallback(
    async (id, payload) => {
      if (isSupabaseConfigured && supabase && syncMode !== 'local') {
        const { data, error } = await supabase
          .from(TABLE_NAME)
          .update(mapResultToDb(payload))
          .eq('id', id)
          .select()
          .single()
        if (error) {
          throw new Error(error.message)
        }
        const updated = mapRowFromDb(data)
        setResults((prev) => prev.map((r) => (r.id === id ? updated : r)))
        setLastUpdated(new Date())
        return updated
      }

      let updatedItem = null
      setResults((prev) => {
        const next = prev.map((r) => {
          if (r.id !== id) return r
          updatedItem = {
            ...r,
            ...payload,
            id,
            score: Number(payload.score) || 0,
          }
          return updatedItem
        })
        writeLocalResults(next)
        return next
      })
      setLastUpdated(new Date())
      return updatedItem
    },
    [syncMode],
  )

  const deleteResult = useCallback(
    async (id) => {
      if (isSupabaseConfigured && supabase && syncMode !== 'local') {
        const { error } = await supabase.from(TABLE_NAME).delete().eq('id', id)
        if (error) {
          throw new Error(error.message)
        }
        setResults((prev) => prev.filter((r) => r.id !== id))
        setLastUpdated(new Date())
        return
      }

      setResults((prev) => {
        const next = prev.filter((r) => r.id !== id)
        writeLocalResults(next)
        return next
      })
      setLastUpdated(new Date())
    },
    [syncMode],
  )

  // Compute how many official Offstage winners are not yet present in current state / Supabase
  const missingOfficialOffstage = useMemo(() => {
    const existingKeys = new Set(results.map(makeDedupeKey))
    return OFFICIAL_OFFSTAGE_RESULTS.filter((item) => !existingKeys.has(makeDedupeKey(item)))
  }, [results])

  const syncOfficialOffstageWinners = useCallback(async () => {
    if (missingOfficialOffstage.length === 0) return 0

    if (isSupabaseConfigured && supabase && syncMode !== 'local') {
      const dbPayload = missingOfficialOffstage.map(mapResultToDb)
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .insert(dbPayload)
        .select()
      if (error) {
        throw new Error(error.message)
      }
      const inserted = (data || []).map(mapRowFromDb)
      setResults((prev) => {
        const seen = new Set(prev.map((r) => r.id))
        const fresh = inserted.filter((r) => !seen.has(r.id))
        return [...fresh, ...prev]
      })
      setLastUpdated(new Date())
      return inserted.length
    }

    setResults((prev) => {
      const existingKeys = new Set(prev.map(makeDedupeKey))
      const toAdd = missingOfficialOffstage.filter((item) => !existingKeys.has(makeDedupeKey(item)))
      const next = [...toAdd, ...prev]
      writeLocalResults(next)
      return next
    })
    setLastUpdated(new Date())
    return missingOfficialOffstage.length
  }, [missingOfficialOffstage, syncMode])

  return {
    results,
    loading,
    syncMode,
    syncError,
    lastUpdated,
    addResult,
    updateResult,
    deleteResult,
    missingOffstageCount: missingOfficialOffstage.length,
    syncOfficialOffstageWinners,
  }
}
