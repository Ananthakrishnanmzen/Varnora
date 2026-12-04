import React from 'react'
import {
  MapPin,
  CalendarDays,
  Download,
  LogIn,
  LogOut,
  Building2,
} from 'lucide-react'
import { COLLEGE_INFO } from '../data/festivalData'
import { PookkalamMandala } from './KeralaMotifs'

export default function Footer({
  onDownloadExcel,
  isAdmin,
  isCertificateUser,
  publicCertificatesEnabled = false,
  onOpenLogin,
  onLogout,
}) {
  return (
    <footer className="relative overflow-hidden bg-[#1a0f0a] text-[#f3e7d1]">
      {/* Woven Kasavu Gold top transition border */}
      <div className="kasavu-border-strip w-full" aria-hidden="true" />

      {/* Warm Nilavilakku radial aura & subtle mandala watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 60% at 50% 0%, rgba(200, 150, 62, 0.14) 0%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 w-[320px] h-[320px] sm:w-[400px] sm:h-[400px]"
      >
        <PookkalamMandala
          className="w-full h-full animate-spin-slow"
          strokeColor="#e7c673"
          opacity={0.11}
          rings={3}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-start">
          {/* Brand & Institution Column */}
          <div className="md:col-span-5 flex flex-col items-start">
            <div className="rounded-2xl bg-[#f6efe2] px-4 py-2.5 border border-[#c8963e]/70 shadow-[0_10px_28px_-12px_rgba(0,0,0,0.75)]">
              <img
                src="/logo.png"
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallback) {
                    e.currentTarget.dataset.fallback = '1'
                    e.currentTarget.src = '/logo.jpeg'
                  }
                }}
                alt="VARNORA — where colours meet culture — ARTS DAY 2026"
                width={1226}
                height={451}
                className="h-12 sm:h-14 w-auto varnora-logo-blend"
              />
            </div>

            <div className="mt-4">
              <p className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#f5d278]">
                <Building2 className="h-4 w-4 shrink-0" />
                <span>{COLLEGE_INFO.collegeName}</span>
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#d7c4a5]/85">
                {COLLEGE_INFO.accreditations.join(' • ')}
              </p>
            </div>

            {isAdmin && (
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onDownloadExcel}
                  className="inline-flex items-center gap-2 rounded-full border border-[#2dd4bf]/35 bg-[#0d9488]/18 px-4 py-2 text-xs font-semibold tracking-wide text-[#99f6e4] transition-all hover:bg-[#0d9488]/35 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export Excel (.xlsx)</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.22em] text-[#e7c673]">
              Festival Sections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#e4d4b9]/85">
              <li>
                <a href="#hero" className="hover:text-[#f5d278] transition-colors">
                  Festival Overview
                </a>
              </li>
              <li>
                <a href="#scoreboard" className="hover:text-[#f5d278] transition-colors">
                  Department Wise Scoreboard
                </a>
              </li>
              <li>
                <a href="#results" className="hover:text-[#f5d278] transition-colors">
                  Event Wise Published Results
                </a>
              </li>
              <li>
                <a href="#schedule" className="hover:text-[#f5d278] transition-colors">
                  Two-Day Live Schedule
                </a>
              </li>
              {!isCertificateUser && publicCertificatesEnabled && (
                <li>
                  <a href="#public-certificates" className="text-[#a7f3d0] hover:text-[#6ee7b7] transition-colors">
                    Download Your Certificate
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Dates, Venues & Admin Portal */}
          <div className="md:col-span-4">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.22em] text-[#e7c673]">
              Festival Dates &amp; Venues
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#e4d4b9]/85">
              <li className="flex items-start gap-2.5">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#c8963e]" />
                <span>03 December 2026 &amp; 04 December 2026</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c8963e]" />
                <span>
                  Indoor Stadium (Samanvaya), Marian Auditorium (Shyama), Seminar Hall (Haritha),
                  Class Rooms (Shwetha &amp; Lohitha) &amp; Off-Stage Area
                </span>
              </li>
              <li className="pt-1">
                {isAdmin || isCertificateUser ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#fca5a5] hover:text-white transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>
                      {isAdmin ? 'Logout Admin Jury Session' : 'Logout Certificate Desk Session'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e7c673] hover:text-[#fbf5e8] transition-colors cursor-pointer"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Admin &amp; Certificate Portal Login</span>
                  </button>
                )}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Signature Bar */}
        <div className="mt-10 pt-6 border-t border-[#e7c673]/18 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#c7b293]/75">
          <p className="font-display tracking-[0.14em] uppercase text-[#e7c673]/85">
            VARNORA — ARTS DAY 2026
          </p>
          <p>{COLLEGE_INFO.collegeName} • Where Colours Meet Culture</p>
        </div>
      </div>
    </footer>
  )
}
