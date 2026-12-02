import React, { useMemo, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  Crown,
  Radio,
  Sparkles,
  Download,
  PlusCircle,
  Wifi,
  HardDrive,
} from 'lucide-react'
import { computeDepartmentStandings } from '../data/festivalData'
import { HouseCrest, KasavuDivider } from './KeralaMotifs'

const CATEGORIES = [
  { id: 'overall', label: 'Overall' },
  { id: 'group', label: 'Group Events' },
  { id: 'individual', label: 'Individual' },
]

export default function DepartmentScoreboard({
  results = [],
  syncMode = 'local',
  lastUpdated,
  isAdmin = false,
  onAddResult,
  onDownloadExcel,
}) {
  const [category, setCategory] = useState('overall')
  const listRef = useRef(null)
  const isInView = useInView(listRef, { once: true, amount: 0.12 })

  const rankedDepartments = useMemo(() => {
    const base = computeDepartmentStandings(results)

    const enriched = base.map((dept) => {
      const score =
        category === 'overall'
          ? dept.totalScore
          : category === 'group'
            ? dept.groupScore
            : dept.individualScore

      const medals =
        category === 'overall'
          ? { first: dept.firstCount, second: dept.secondCount, third: dept.thirdCount }
          : category === 'group'
            ? { first: dept.grpFirst, second: dept.grpSecond, third: dept.grpThird }
            : { first: dept.indFirst, second: dept.indSecond, third: dept.indThird }

      return { ...dept, activeScore: score, activeMedals: medals }
    })

    enriched.sort((a, b) => {
      if (b.activeScore !== a.activeScore) return b.activeScore - a.activeScore
      if (b.activeMedals.first !== a.activeMedals.first)
        return b.activeMedals.first - a.activeMedals.first
      if (b.activeMedals.second !== a.activeMedals.second)
        return b.activeMedals.second - a.activeMedals.second
      if (b.activeMedals.third !== a.activeMedals.third)
        return b.activeMedals.third - a.activeMedals.third
      return a.name.localeCompare(b.name)
    })

    const maxScore = Math.max(...enriched.map((d) => d.activeScore), 1)

    return enriched.map((dept, index) => ({
      ...dept,
      displayRank: index + 1,
      barPercent:
        dept.activeScore > 0
          ? Math.max(8, Math.round((dept.activeScore / (maxScore * 1.06)) * 100))
          : 0,
    }))
  }, [results, category])

  const formattedTime = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Live'

  return (
    <section
      id="scoreboard"
      className="relative scroll-mt-20 py-14 sm:py-20 bg-gradient-to-b from-[#f6efe2] via-[#f1e6d2] to-[#f6efe2]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dc2626]/28 bg-[#dc2626]/8 px-3.5 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#991b1b]">
              <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
              <span>Live Department Standings</span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                syncMode === 'realtime'
                  ? 'border-[#059669]/35 bg-[#059669]/10 text-[#065f46]'
                  : 'border-[#c8963e]/40 bg-[#fbf7ef]/85 text-[#754b20]'
              }`}
            >
              {syncMode === 'realtime' ? (
                <>
                  <Wifi className="h-3 w-3" />
                  <span>Supabase Live • {formattedTime}</span>
                </>
              ) : (
                <>
                  <HardDrive className="h-3 w-3" />
                  <span>Synced {formattedTime}</span>
                </>
              )}
            </span>
          </div>

          <h2 className="mt-4 text-2xl sm:text-4xl font-bold tracking-tight text-[#2c1810]">
            Academic Department Scoreboard
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#663e24]">
            Cumulative points automatically calculated from published VARNORA 2026 event results
            across all six academic departments of Santhigiri College of Computer Sciences.
          </p>

          {/* Transparent Official Scoring Rules Strip */}
          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl border border-[#c8963e]/35 bg-[#fbf7ef]/88 px-4 py-2 text-xs text-[#4e2614] shadow-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#0d9488]" />
              <strong>Individual:</strong> 1st = 5 pts • 2nd = 3 pts • 3rd = 1 pt
            </span>
            <span className="hidden sm:inline text-[#c8963e]">|</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#dc2626]" />
              <strong>Group:</strong> 1st = 10 pts • 2nd = 5 pts • 3rd = 3 pts
            </span>
          </div>

          <KasavuDivider className="mt-5 w-full max-w-md" />

          {/* Category Switcher + Quick Actions */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
            <div
              role="tablist"
              aria-label="Department scoreboard category filter"
              className="inline-flex items-center rounded-full border border-[#c8963e]/45 bg-[#fbf7ef]/92 p-1 shadow-xs"
            >
              {CATEGORIES.map((tab) => {
                const active = category === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(tab.id)}
                    className={`relative rounded-full px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      active ? 'text-[#fbf5e8]' : 'text-[#5b2d18] hover:text-[#2c1810]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="deptLeaderboardTab"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-[#4e140c] border border-[#c8963e]/65 shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onAddResult}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#2c1810] px-4 py-2 text-xs font-semibold text-[#f5d278] border border-[#c8963e]/60 hover:bg-[#4e140c] transition-colors cursor-pointer"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Add Result</span>
                </button>

                <button
                  type="button"
                  onClick={onDownloadExcel}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#c8963e]/55 bg-[#fbf7ef]/90 px-4 py-2 text-xs font-semibold text-[#4e140c] hover:bg-[#4e140c] hover:text-[#fbf5e8] transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Results (.xlsx)</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 6 Department Standings Cards */}
        <div ref={listRef} className="mt-8 grid grid-cols-1 gap-4">
          {rankedDepartments.map((dept) => {
            const isLeader = dept.displayRank === 1 && dept.activeScore > 0
            return (
              <motion.article
                key={dept.id}
                layout
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                className={`relative overflow-hidden rounded-2xl p-4 sm:p-5 transition-shadow ${
                  isLeader
                    ? 'bg-gradient-to-br from-[#fdf9f0] via-[#faf1de] to-[#f3e3bf] border border-[#c8963e]/75 shadow-[0_14px_34px_-16px_rgba(142,103,28,0.44)]'
                    : 'kasavu-card hover:border-[#c8963e]/60'
                }`}
              >
                {/* Left Department Pigment Accent Strip */}
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-1.5"
                  style={{ backgroundColor: dept.accent }}
                />

                <div className="pl-2.5 sm:pl-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {/* Rank + Crest + Name */}
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <div
                        className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm sm:text-base font-bold tabular-nums ${
                          isLeader
                            ? 'bg-gradient-to-br from-[#e7c673] to-[#b27d1c] text-[#2c1810] shadow-sm'
                            : 'bg-[#efe4ce] text-[#5c2c16] border border-[#c8963e]/30'
                        }`}
                      >
                        {isLeader ? (
                          <Crown className="h-4.5 w-4.5" aria-label="Rank 1" />
                        ) : (
                          `#${dept.displayRank}`
                        )}
                      </div>

                      <HouseCrest color={dept.accent} size={38} />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base sm:text-xl font-bold text-[#2c1810] truncate">
                            {dept.name}
                          </h3>
                          {isLeader && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#c8963e]/22 border border-[#c8963e]/50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#7c530e]">
                              <Sparkles className="h-3 w-3" />
                              Leading
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6d452a]">
                          Dept. Code: <strong className="text-[#4a2212]">{dept.code}</strong>
                          <span className="mx-1.5 text-[#c8963e]">•</span>
                          <span>
                            Group {dept.groupScore} pts • Individual {dept.individualScore} pts
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Medal Breakdown + Cumulative Total */}
                    <div className="flex items-center gap-4 sm:gap-6 ml-auto">
                      <div
                        aria-label={`${dept.activeMedals.first} First, ${dept.activeMedals.second} Second, ${dept.activeMedals.third} Third`}
                        className="hidden sm:flex items-center gap-3 rounded-full border border-[#c8963e]/30 bg-[#fbf7ef]/85 px-3.5 py-1.5 text-xs font-semibold tabular-nums text-[#4f2615]"
                      >
                        <span className="inline-flex items-center gap-1.5" title="1st Places">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#eab308]" />
                          <span>1st: {dept.activeMedals.first}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5" title="2nd Places">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#9ca3af]" />
                          <span>2nd: {dept.activeMedals.second}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5" title="3rd Places">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#b45309]" />
                          <span>3rd: {dept.activeMedals.third}</span>
                        </span>
                      </div>

                      <div className="text-right">
                        <div className="font-display text-2xl sm:text-3xl font-bold leading-none text-[#2c1810] tabular-nums">
                          {dept.activeScore}
                        </div>
                        <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#855a2c]">
                          Points
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Animated Progress Bar */}
                  <div className="mt-3.5">
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#e6d7bd]/85 p-[2px] shadow-inner">
                      <motion.div
                        initial={{ width: '0%' }}
                        animate={{ width: isInView ? `${dept.barPercent}%` : '0%' }}
                        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                        className={`relative h-full rounded-full bg-gradient-to-r ${dept.gradient} overflow-hidden`}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent"
                        />
                      </motion.div>
                    </div>
                  </div>

                  {/* Mobile Medal Row */}
                  <div className="mt-2.5 flex sm:hidden items-center justify-between text-xs font-semibold tabular-nums text-[#633c23]">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#eab308]" />
                        1st: {dept.activeMedals.first}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#9ca3af]" />
                        2nd: {dept.activeMedals.second}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-[#b45309]" />
                        3rd: {dept.activeMedals.third}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#845930]">
                      {dept.resultsCount} podium{dept.resultsCount === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
