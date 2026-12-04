import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Mail, Eye, EyeOff, X, AlertCircle, ShieldCheck } from 'lucide-react'
import { authenticatePortalUser } from '../lib/supabaseClient'
import { KasavuCorner } from './KeralaMotifs'

export default function AdminLoginModal({ open, onClose, onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const emailInputRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setError('')
    setPassword('')
    setShowPassword(false)
    const timer = setTimeout(() => emailInputRef.current?.focus(), 80)

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter both Email ID and Password.')
      return
    }
    const session = authenticatePortalUser(email, password)
    if (!session) {
      setError('Invalid Email ID or Password. Please check your portal credentials.')
      return
    }
    setError('')
    onSuccess?.(session)
    onClose?.()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a0f0a]/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-login-title"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#c8963e]/60 bg-[#fbf7ef] shadow-2xl"
          >
            <div className="kasavu-border-strip w-full" aria-hidden="true" />
            <KasavuCorner className="pointer-events-none absolute top-3 left-2 h-6 w-6 opacity-45" />
            <KasavuCorner
              className="pointer-events-none absolute top-3 right-2 h-6 w-6 opacity-45"
              flipX
            />

            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2c1810] text-[#e7c673] border border-[#c8963e]/60 shadow-sm">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-display text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8e671c]">
                      VARNORA 2026 • Santhigiri
                    </p>
                    <h2
                      id="admin-login-title"
                      className="text-xl font-bold text-[#2c1810]"
                    >
                      Portal Login
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close login modal"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c8963e]/35 bg-[#f6efe2] text-[#4e140c] hover:bg-[#4e140c] hover:text-[#f6efe2] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-xs sm:text-sm text-[#663e24]">
                Sign in with <strong>Admin Jury</strong> credentials to manage results &amp; Excel,
                or <strong>Certificate Desk</strong> credentials to download winner certificates.
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5b2d18]"
                  >
                    Email ID
                  </label>
                  <div className="relative mt-1.5">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9a6e24]"
                      aria-hidden="true"
                    />
                    <input
                      ref={emailInputRef}
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (error) setError('')
                      }}
                      placeholder="Enter portal email ID"
                      className="w-full rounded-xl border border-[#c8963e]/45 bg-[#f6efe2]/75 py-2.5 pl-10 pr-3.5 text-sm text-[#2c1810] placeholder:text-[#8f6d4f] focus:border-[#9e701e] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5b2d18]"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <Lock
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9a6e24]"
                      aria-hidden="true"
                    />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (error) setError('')
                      }}
                      placeholder="Enter password"
                      className="w-full rounded-xl border border-[#c8963e]/45 bg-[#f6efe2]/75 py-2.5 pl-10 pr-11 text-sm text-[#2c1810] placeholder:text-[#8f6d4f] focus:border-[#9e701e] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-[#7a502d] hover:text-[#2c1810] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[#dc2626]/35 bg-[#dc2626]/8 px-3.5 py-2.5 text-xs font-medium text-[#991b1b]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-[#c8963e]/45 bg-[#f6efe2] px-4 py-2.5 text-xs font-semibold text-[#4e140c] hover:bg-[#ebe0ca] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4e140c] px-6 py-2.5 text-xs font-semibold tracking-wide text-[#fbf5e8] border border-[#c8963e]/70 shadow-sm hover:bg-[#61190f] transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
