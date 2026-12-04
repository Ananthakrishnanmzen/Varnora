import { useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

const LOCAL_SETTING_KEY = 'varnora_2026_public_certificates_enabled_v1'
const TABLE_NAME = 'festival_settings'
const SETTING_ROW_KEY = 'public_certificates'

function readLocalSetting() {
  try {
    return window.localStorage.getItem(LOCAL_SETTING_KEY) === 'true'
  } catch {
    return false
  }
}

function writeLocalSetting(enabled) {
  try {
    window.localStorage.setItem(LOCAL_SETTING_KEY, enabled ? 'true' : 'false')
  } catch {
    // ignore quota errors
  }
}

/**
 * Syncs the Admin-controlled Public/Private Certificates master switch
 * via `public.festival_settings` (defaults strictly to Private = false).
 */
export function usePublicCertificatesSetting() {
  const [publicCertificatesEnabled, setPublicCertificatesEnabled] = useState(() =>
    isSupabaseConfigured ? false : readLocalSetting(),
  )
  const [settingLoading, setSettingLoading] = useState(isSupabaseConfigured)
  const [togglingPublicCerts, setTogglingPublicCerts] = useState(false)
  const [settingSyncMode, setSettingSyncMode] = useState(
    isSupabaseConfigured ? 'connecting' : 'local',
  )
  const [settingError, setSettingError] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setSettingSyncMode('local')
      const onStorage = (e) => {
        if (e.key === LOCAL_SETTING_KEY) {
          setPublicCertificatesEnabled(e.newValue === 'true')
        }
      }
      window.addEventListener('storage', onStorage)
      return () => window.removeEventListener('storage', onStorage)
    }

    let cancelled = false
    let fetchFailed = false

    const fetchSetting = async () => {
      setSettingLoading(true)
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select('key, value')
        .eq('key', SETTING_ROW_KEY)
        .maybeSingle()

      if (cancelled) return

      if (error) {
        fetchFailed = true
        setSettingSyncMode('local')
        setSettingError(
          `Run supabase/festival_settings.sql in Supabase to enable live Public/Private toggle (${error.message}).`,
        )
        setPublicCertificatesEnabled(false)
        setSettingLoading(false)
        return
      }

      const enabled = Boolean(data?.value?.enabled)
      setPublicCertificatesEnabled(enabled)
      writeLocalSetting(enabled)
      setSettingError('')
      setSettingSyncMode('realtime')
      setSettingLoading(false)
    }

    fetchSetting()

    const channel = supabase
      .channel('varnora-2026-festival-settings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE_NAME },
        (payload) => {
          if (cancelled) return
          if (
            (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') &&
            payload.new?.key === SETTING_ROW_KEY
          ) {
            const enabled = Boolean(payload.new?.value?.enabled)
            setPublicCertificatesEnabled(enabled)
            writeLocalSetting(enabled)
          } else if (
            payload.eventType === 'DELETE' &&
            payload.old?.key === SETTING_ROW_KEY
          ) {
            setPublicCertificatesEnabled(false)
            writeLocalSetting(false)
          }
        },
      )
      .subscribe((status) => {
        if (cancelled) return
        if (status === 'SUBSCRIBED' && !fetchFailed) {
          setSettingSyncMode('realtime')
        }
      })

    return () => {
      cancelled = true
      supabase.removeChannel(channel)
    }
  }, [])

  const setPublicVisibility = useCallback(async (nextEnabled) => {
    const enabled = Boolean(nextEnabled)

    if (isSupabaseConfigured && supabase) {
      setTogglingPublicCerts(true)
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .upsert(
          {
            key: SETTING_ROW_KEY,
            value: { enabled },
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'key' },
        )
        .select('key, value')
        .single()
      setTogglingPublicCerts(false)

      if (error || !data) {
        const msg = error?.message || 'Unable to update festival_settings in Supabase.'
        setSettingError(
          `Could not update Public/Private switch (${msg}). Run supabase/festival_settings.sql in Supabase SQL Editor.`,
        )
        return { ok: false, error: msg }
      }

      const verified = Boolean(data?.value?.enabled)
      setPublicCertificatesEnabled(verified)
      writeLocalSetting(verified)
      setSettingError('')
      setSettingSyncMode('realtime')
      return { ok: true, enabled: verified, mode: 'realtime' }
    }

    setPublicCertificatesEnabled(enabled)
    writeLocalSetting(enabled)
    return { ok: true, enabled, mode: 'local' }
  }, [])

  return {
    publicCertificatesEnabled,
    settingLoading,
    togglingPublicCerts,
    settingSyncMode,
    settingError,
    setPublicVisibility,
  }
}
