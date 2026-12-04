import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() || ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || ''

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null

export const ADMIN_CREDENTIALS = {
  email: (import.meta.env.VITE_ADMIN_EMAIL?.trim() || 'artfestsanthigiri@gmail.com').toLowerCase(),
  password: import.meta.env.VITE_ADMIN_PASSWORD || 'artfest@2026',
}

export const CERTIFICATE_CREDENTIALS = {
  email: (import.meta.env.VITE_CERTIFICATE_EMAIL?.trim() || 'certificate@gmail.com').toLowerCase(),
  password: import.meta.env.VITE_CERTIFICATE_PASSWORD || 'certificate@fest',
}

export function validateAdminCredentials(email, password) {
  const normalizedEmail = (email || '').trim().toLowerCase()
  return (
    normalizedEmail === ADMIN_CREDENTIALS.email &&
    password === ADMIN_CREDENTIALS.password
  )
}

export function validateCertificateCredentials(email, password) {
  const normalizedEmail = (email || '').trim().toLowerCase()
  return (
    normalizedEmail === CERTIFICATE_CREDENTIALS.email &&
    password === CERTIFICATE_CREDENTIALS.password
  )
}

/**
 * Authenticates either the Festival Admin or the Certificate Desk account.
 * Returns { role: 'admin' | 'certificate', email: string } or null if invalid.
 */
export function authenticatePortalUser(email, password) {
  const normalizedEmail = (email || '').trim().toLowerCase()
  if (validateAdminCredentials(normalizedEmail, password)) {
    return { role: 'admin', email: normalizedEmail }
  }
  if (validateCertificateCredentials(normalizedEmail, password)) {
    return { role: 'certificate', email: normalizedEmail }
  }
  return null
}
