import React from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Trophy,
  CalendarDays,
  MapPin,
  Download,
  Building2,
} from 'lucide-react'
import { COLLEGE_INFO, COMPETITIVE_EVENTS, DEPARTMENTS } from '../data/festivalData'
import { PookkalamMandala, KasavuCorner } from './KeralaMotifs'
import AmbientPetals from './AmbientPetals'

export default function HeroSection({
  publishedCount = 0,
  leadingDepartment = null,
  onDownloadExcel,
}) {
  const stats = [
    {
      value: String(DEPARTMENTS.length).padStart(2, '0'),
      label: 'Academic Departments',
      accent: '#7c3aed',
    },
    {
      value: String(COMPETITIVE_EVENTS.length),
      label: 'Stage & Off-Stage Events',
      accent: '#dc2626',
    },
    {
      value: String(publishedCount).padStart(2, '0'),
      label: 'Published Results',
      accent: '#0d9488',
    },
    {
      value: leadingDepartment && leadingDepartment.totalScore > 0
        ? leadingDepartment.code
        : 'LIVE',
      label:
        leadingDepartment && leadingDepartment.totalScore > 0
          ? `Leading • ${leadingDepartment.totalScore} pts`
          : '03–04 Dec 2026',
      accent: '#f59e0b',
    },
  ]

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#f6efe2] parchment-grain pt-8 pb-14 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-22"
    >
      {/* Fluid Kerala watercolor pigment corner washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 42% at 6% 18%, rgba(245, 158, 11, 0.15) 0%, transparent 72%), radial-gradient(ellipse 38% 36% at 10% 82%, rgba(220, 38, 38, 0.1) 0%, transparent 70%), radial-gradient(ellipse 44% 40% at 94% 20%, rgba(13, 148, 136, 0.13) 0%, transparent 72%), radial-gradient(ellipse 42% 40% at 90% 84%, rgba(124, 58, 237, 0.11) 0%, transparent 70%)',
        }}
      />

      {/* Drifting marigold & rose petals */}
      <AmbientPetals />

      {/* Counter-rotating subtle golden Pookkalam mandala watermarks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 sm:-top-32 sm:-left-32 w-[300px] h-[300px] sm:w-[460px] sm:h-[460px]"
      >
        <PookkalamMandala
          className="w-full h-full animate-spin-slow"
          strokeColor="#b88829"
          opacity={0.15}
          rings={3}
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-28 sm:-bottom-36 sm:-right-32 w-[310px] h-[310px] sm:w-[470px] sm:h-[470px]"
      >
        <PookkalamMandala
          className="w-full h-full animate-spin-slow-reverse"
          strokeColor="#b88829"
          opacity={0.14}
          rings={3}
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[490px] sm:h-[490px]"
      >
        <PookkalamMandala
          className="w-full h-full animate-spin-slow"
          strokeColor="#c8963e"
          opacity={0.09}
          rings={3}
        />
      </div>

      {/* Main Content — no intermediate z-index wrapper so logo multiply blends seamlessly into #f6efe2 */}
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
          {/* College Identity & Accreditations Banner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c8963e]/50 bg-[#fbf7ef]/88 px-4 py-1.5 shadow-xs backdrop-blur-sm">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-[#9a6b1d]" aria-hidden="true" />
              <span className="font-display text-[10px] sm:text-xs font-bold tracking-[0.16em] uppercase text-[#2c1810]">
                {COLLEGE_INFO.collegeName}
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-medium text-[#6c4427]">
              {COLLEGE_INFO.accreditations.map((item, idx) => (
                <React.Fragment key={item}>
                  <span>{item}</span>
                  {idx < COLLEGE_INFO.accreditations.length - 1 && (
                    <span className="text-[#c8963e]" aria-hidden="true">
                      •
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </motion.div>

          {/* Hero Centerpiece: Seamlessly Blended Logo */}
          <div className="relative mt-5 sm:mt-7 w-full max-w-[335px] sm:max-w-[520px] lg:max-w-[630px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-4 -inset-y-6 rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(255, 249, 232, 0.9) 0%, rgba(245, 198, 92, 0.16) 52%, transparent 78%)',
              }}
            />
            <h1 className="sr-only">
              VARNORA — Arts Day 2026 — Santhigiri College of Computer Sciences
            </h1>
            <motion.img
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
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto w-full h-auto varnora-logo-blend"
            />
          </div>

          {/* Dates & Venue Pill Row */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-4"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c8963e]/45 bg-[#fbf7ef]/85 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#2c1810] shadow-xs">
              <CalendarDays className="h-4 w-4 text-[#b78628]" />
              <span>03 December 2026 &amp; 04 December 2026</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c8963e]/35 bg-[#fbf7ef]/70 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#643d23]">
              <MapPin className="h-4 w-4 text-[#b78628]" />
              <span>5 Stages &amp; Campus Off-Stage Venues</span>
            </span>
          </motion.div>

          {/* Editorial Description */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-2xl font-editorial text-xl sm:text-2xl leading-relaxed text-[#4b2316] italic"
          >
            Live Arts Day schedules, real-time six-department standings, and official published
            results synced instantaneously across campus and auditorium screens.
          </motion.p>

          {/* Hero CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex w-full sm:w-auto flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-3.5"
          >
            <a
              href="#scoreboard"
              className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-[#4e140c] px-6 py-3.5 text-sm font-semibold tracking-wide text-[#fbf5e8] border border-[#c8963e]/75 shadow-[0_12px_28px_-10px_rgba(78,20,12,0.55)] transition-all duration-300 hover:bg-[#61190f] hover:-translate-y-0.5 active:translate-y-0"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#f3d47c]/22 to-transparent animate-shimmer-gold"
              />
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#fbbf24] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
              </span>
              <Trophy className="relative h-4 w-4 text-[#e7c673]" aria-hidden="true" />
              <span className="relative">Live Scoreboard</span>
            </a>

            <a
              href="#schedule"
              className="group inline-flex items-center justify-center gap-2 rounded-full border border-[#c8963e]/60 bg-[#fbf7ef]/90 px-6 py-3.5 text-sm font-semibold tracking-wide text-[#2c1810] shadow-xs backdrop-blur-sm transition-all duration-300 hover:border-[#9e701e] hover:bg-[#fffdf8] hover:-translate-y-0.5"
            >
              <span>Live Happenings &amp; Schedule</span>
              <ArrowRight className="h-4 w-4 text-[#9e701e] transition-transform duration-300 group-hover:translate-x-1" />
            </a>

            <button
              type="button"
              onClick={onDownloadExcel}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0d9488]/45 bg-[#0d9488]/10 px-5 py-3.5 text-sm font-semibold tracking-wide text-[#0f5c55] transition-all duration-300 hover:bg-[#0d9488] hover:text-[#fbf7ef] hover:-translate-y-0.5 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Results (.xlsx)</span>
            </button>
          </motion.div>
        </div>

        {/* Kasavu-framed Festival Quick Metrics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-11 sm:mt-14 rounded-2xl kasavu-card px-4 py-5 sm:px-8 sm:py-6"
        >
          <KasavuCorner className="pointer-events-none absolute top-1.5 left-1.5 h-6 w-6 opacity-55" />
          <KasavuCorner
            className="pointer-events-none absolute top-1.5 right-1.5 h-6 w-6 opacity-55"
            flipX
          />
          <KasavuCorner
            className="pointer-events-none absolute bottom-1.5 left-1.5 h-6 w-6 opacity-55"
            flipY
          />
          <KasavuCorner
            className="pointer-events-none absolute bottom-1.5 right-1.5 h-6 w-6 opacity-55"
            flipX
            flipY
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-5 gap-x-4 sm:gap-x-6">
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col items-center text-center px-2 ${
                  idx % 2 === 1 ? 'border-l border-[#c8963e]/25' : ''
                } ${idx >= 2 ? 'lg:border-l lg:border-[#c8963e]/25' : ''}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rotate-45 shrink-0"
                    style={{ backgroundColor: stat.accent }}
                    aria-hidden="true"
                  />
                  <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#2c1810] tabular-nums">
                    {stat.value}
                  </span>
                </div>
                <span className="mt-1 text-xs sm:text-[13px] font-medium text-[#6c4428]">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
