import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Award,
  MapPin,
  Clock,
  CalendarDays,
  Hash,
  Users,
  Pencil,
  Trash2,
  PlusCircle,
  Download,
  CheckCircle2,
} from 'lucide-react'
import { DEPARTMENT_MAP, DEPARTMENT_NAMES } from '../data/festivalData'
import { KasavuDivider } from './KeralaMotifs'

const POSITION_ORDER = { '1st': 1, '2nd': 2, '3rd': 3 }

const POSITION_STYLES = {
  '1st': {
    badge: 'bg-gradient-to-br from-[#f5d278] to-[#b78628] text-[#2c1810] border-[#a57420]',
    ring: 'border-[#c8963e]/55 bg-[#fdf8eb]',
  },
  '2nd': {
    badge: 'bg-gradient-to-br from-[#e5e7eb] to-[#9ca3af] text-[#1f2937] border-[#9ca3af]',
    ring: 'border-[#c8963e]/30 bg-[#fbf7ef]',
  },
  '3rd': {
    badge: 'bg-gradient-to-br from-[#f2ba8c] to-[#b45309] text-[#fffbeb] border-[#b45309]',
    ring: 'border-[#c8963e]/30 bg-[#fbf7ef]',
  },
}

export default function LiveResultsSection({
  results = [],
  loading = false,
  isAdmin = false,
  onAddResult,
  onEditResult,
  onDeleteResult,
  onDownloadExcel,
}) {
  const [dayFilter, setDayFilter] = useState('all')
  const [deptFilter, setDeptFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    return results.filter((r) => {
      if (dayFilter !== 'all' && r.day !== dayFilter) return false
      if (deptFilter !== 'all' && r.department !== deptFilter) return false
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false
      if (q) {
        const hay =
          `${r.eventName} ${r.participants} ${r.chestNumbers} ${r.department} ${r.stage} ${r.venue}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [results, dayFilter, deptFilter, categoryFilter, query])

  // Group filtered results by Event for clean podium presentation
  const groupedByEvent = useMemo(() => {
    const groups = new Map()
    for (const r of filteredResults) {
      const key = `${r.eventId || r.eventName}-${r.date}`
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          eventId: r.eventId,
          eventName: r.eventName,
          category: r.category,
          stage: r.stage,
          venue: r.venue,
          day: r.day,
          date: r.date,
          time: r.time,
          entries: [],
        })
      }
      groups.get(key).entries.push(r)
    }

    return Array.from(groups.values()).map((group) => ({
      ...group,
      entries: [...group.entries].sort(
        (a, b) => (POSITION_ORDER[a.position] || 99) - (POSITION_ORDER[b.position] || 99),
      ),
    }))
  }, [filteredResults])

  const handleConfirmDelete = async (id) => {
    await onDeleteResult?.(id)
    setConfirmDeleteId(null)
  }

  return (
    <section id="results" className="relative scroll-mt-20 py-14 sm:py-20 bg-[#f6efe2] parchment-grain">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.24em] text-[#8e671c]">
            <Award className="h-4 w-4 text-[#c8963e]" />
            Official Festival Roll of Honour
          </span>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-tight text-[#2c1810]">
            Event Wise Published Results
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#663e24]">
            Verified winning positions, chest numbers, participants, department points, stages, and
            venues — updating live as each event concludes.
          </p>
          <KasavuDivider className="mt-5 w-full max-w-md" />
        </div>

        {/* Filter & Export Controls Bar */}
        <div className="mt-8 rounded-2xl kasavu-card p-4 sm:p-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
            {/* Search */}
            <div className="relative flex-1 min-w-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8e671c]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search event, participant, chest no., department, or stage..."
                aria-label="Search published results"
                className="w-full rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] py-2.5 pl-10 pr-4 text-sm text-[#2c1810] placeholder:text-[#8d6b4c] focus:border-[#9e701e] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
              />
            </div>

            {/* Day + Category + Department Dropdowns */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:items-center gap-2.5">
              <select
                aria-label="Filter by day"
                value={dayFilter}
                onChange={(e) => setDayFilter(e.target.value)}
                className="rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
              >
                <option value="all">All Days</option>
                <option value="Day 1">Day 1 • 03 Dec</option>
                <option value="Day 2">Day 2 • 04 Dec</option>
                <option value="Offstage">Offstage • 30 Nov – 01 Dec</option>
              </select>

              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
              >
                <option value="all">All Categories</option>
                <option value="group">Group Events</option>
                <option value="individual">Individual Events</option>
              </select>

              <select
                aria-label="Filter by academic department"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="col-span-2 sm:col-span-1 rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
              >
                <option value="all">All 6 Departments</option>
                {DEPARTMENT_NAMES.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3.5 pt-3.5 border-t border-[#c8963e]/22 flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-xs font-medium text-[#6b4227]">
              Showing <strong className="text-[#2c1810] tabular-nums">{filteredResults.length}</strong>{' '}
              published result{filteredResults.length === 1 ? '' : 's'} across{' '}
              <strong className="text-[#2c1810] tabular-nums">{groupedByEvent.length}</strong>{' '}
              event{groupedByEvent.length === 1 ? '' : 's'}
            </p>

            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAddResult?.(null)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#4e140c] px-4 py-1.5 text-xs font-semibold text-[#fbf5e8] border border-[#c8963e]/65 hover:bg-[#641a10] transition-colors cursor-pointer"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-[#e7c673]" />
                  <span>Add Result</span>
                </button>

                <button
                  type="button"
                  onClick={onDownloadExcel}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0d9488]/45 bg-[#0d9488]/10 px-4 py-1.5 text-xs font-semibold text-[#0f5c55] hover:bg-[#0d9488] hover:text-[#fbf7ef] transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Results (.xlsx)</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Grouped Event Result Cards */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="h-52 rounded-2xl kasavu-card animate-pulse bg-[#efe4ce]/60"
              />
            ))}
          </div>
        ) : groupedByEvent.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {groupedByEvent.map((group) => (
              <motion.article
                key={group.key}
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-2xl kasavu-card flex flex-col"
              >
                {/* Event Header Strip */}
                <div className="border-b border-[#c8963e]/25 bg-gradient-to-r from-[#2c1810] via-[#40180e] to-[#2c1810] px-4 py-3.5 sm:px-5 text-[#f6efe2]">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            group.category === 'group'
                              ? 'bg-[#dc2626]/25 text-[#fecaca] border border-[#f87171]/35'
                              : 'bg-[#0d9488]/25 text-[#99f6e4] border border-[#2dd4bf]/35'
                          }`}
                        >
                          {group.category === 'group' ? 'Group' : 'Individual'}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#059669]/22 border border-[#34d399]/35 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#a7f3d0]">
                          <CheckCircle2 className="h-3 w-3" />
                          Completed
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-[#fbf5e8]">
                        {group.eventName}
                      </h3>
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onAddResult?.(group.eventId)}
                        className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#e7c673]/45 bg-[#f6efe2]/10 px-2.5 py-1 text-[11px] font-semibold text-[#f5d278] hover:bg-[#e7c673]/20 transition-colors cursor-pointer"
                      >
                        <PlusCircle className="h-3 w-3" />
                        <span>Add Rank</span>
                      </button>
                    )}
                  </div>

                  {/* Stage, Place/Venue, Date, Time */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] sm:text-xs text-[#e7d4b3]/85">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#e7c673]" />
                      <span>
                        {group.stage} • {group.venue}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-[#e7c673]" />
                      <span>{group.date}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#e7c673]" />
                      <span>{group.time}</span>
                    </span>
                  </div>
                </div>

                {/* Winning Positions List */}
                <div className="p-4 sm:p-5 space-y-3 flex-1">
                  {group.entries.map((entry) => {
                    const deptInfo = DEPARTMENT_MAP[entry.department]
                    const posStyle = POSITION_STYLES[entry.position] || POSITION_STYLES['3rd']
                    const isConfirming = confirmDeleteId === entry.id

                    return (
                      <div
                        key={entry.id}
                        className={`rounded-xl border p-3.5 transition-colors ${posStyle.ring}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            {/* Position Medal */}
                            <span
                              className={`inline-flex h-8 w-10 shrink-0 items-center justify-center rounded-lg border font-display text-xs font-bold shadow-xs ${posStyle.badge}`}
                            >
                              {entry.position}
                            </span>

                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#2c1810] leading-snug break-words">
                                {entry.participants}
                              </p>

                              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                                <span
                                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold"
                                  style={{
                                    backgroundColor: `${deptInfo?.accent || '#c8963e'}18`,
                                    color: deptInfo?.accent || '#5b2d18',
                                  }}
                                >
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: deptInfo?.accent || '#c8963e' }}
                                  />
                                  {entry.department}
                                </span>

                                <span className="inline-flex items-center gap-1 rounded-full border border-[#c8963e]/30 bg-[#f6efe2] px-2.5 py-0.5 text-[11px] font-semibold text-[#5e381d]">
                                  <Hash className="h-3 w-3 text-[#9e701e]" />
                                  Chest: {entry.chestNumbers}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Score Pill */}
                          <div className="shrink-0 text-right">
                            <span className="inline-flex items-center rounded-full bg-[#4e140c] px-2.5 py-1 font-display text-xs font-bold text-[#f5d278] tabular-nums">
                              +{entry.score} pts
                            </span>
                          </div>
                        </div>

                        {/* Admin Edit / Delete Row */}
                        {isAdmin && (
                          <div className="mt-3 pt-2.5 border-t border-[#c8963e]/20 flex items-center justify-end gap-2">
                            {isConfirming ? (
                              <>
                                <span className="text-[11px] font-semibold text-[#991b1b] mr-auto">
                                  Delete this result?
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-full border border-[#c8963e]/40 bg-[#f6efe2] px-3 py-1 text-[11px] font-semibold text-[#4e140c] cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleConfirmDelete(entry.id)}
                                  className="rounded-full bg-[#dc2626] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#b91c1c] cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onEditResult?.(entry)}
                                  className="inline-flex items-center gap-1 rounded-full border border-[#c8963e]/45 bg-[#f6efe2] px-3 py-1 text-[11px] font-semibold text-[#4e140c] hover:bg-[#4e140c] hover:text-[#fbf5e8] transition-colors cursor-pointer"
                                >
                                  <Pencil className="h-3 w-3" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(entry.id)}
                                  className="inline-flex items-center gap-1 rounded-full border border-[#dc2626]/35 bg-[#dc2626]/8 px-3 py-1 text-[11px] font-semibold text-[#991b1b] hover:bg-[#dc2626] hover:text-white transition-colors cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  <span>Delete</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl kasavu-card px-6 py-12 text-center">
            <Users className="mx-auto h-8 w-8 text-[#c8963e]" />
            <h3 className="mt-3 text-lg font-bold text-[#2c1810]">No Published Results Match</h3>
            <p className="mt-1 text-sm text-[#6d452a]">
              {results.length === 0
                ? 'Results will appear here live as soon as the festival jury publishes them.'
                : 'Try resetting your search or department filter to view all published results.'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              {results.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setDayFilter('all')
                    setDeptFilter('all')
                    setCategoryFilter('all')
                    setQuery('')
                  }}
                  className="rounded-full border border-[#c8963e]/50 bg-[#fbf7ef] px-5 py-2 text-xs font-semibold text-[#4e140c] hover:bg-[#efe4ce] cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onAddResult?.(null)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#4e140c] px-5 py-2 text-xs font-semibold text-[#fbf5e8] border border-[#c8963e]/65 hover:bg-[#61190f] cursor-pointer"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-[#e7c673]" />
                  <span>Publish Result</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
