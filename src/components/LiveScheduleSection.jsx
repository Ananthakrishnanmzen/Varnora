import React, { useMemo, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CalendarDays,
  MapPin,
  Clock,
  Search,
  Radio,
  CheckCircle2,
  Sparkles,
  PlusCircle,
  Coffee,
  Trophy,
} from 'lucide-react'
import {
  SCHEDULE_EVENTS,
  STAGES,
  getEventStatus,
} from '../data/festivalData'
import { KasavuDivider } from './KeralaMotifs'

const DAYS = [
  { id: 'Day 1', date: '03 December 2026', label: 'Day 1 • 03 Dec 2026' },
  { id: 'Day 2', date: '04 December 2026', label: 'Day 2 • 04 Dec 2026' },
]

const STATUS_BADGE = {
  'Live Now': {
    className:
      'bg-[#dc2626]/12 text-[#b91c1c] border-[#dc2626]/35',
    dot: 'bg-[#dc2626] animate-ping',
    solidDot: 'bg-[#dc2626]',
  },
  Completed: {
    className:
      'bg-[#059669]/12 text-[#065f46] border-[#059669]/35',
    dot: null,
    solidDot: 'bg-[#059669]',
  },
  Upcoming: {
    className:
      'bg-[#c8963e]/15 text-[#7c530e] border-[#c8963e]/40',
    dot: null,
    solidDot: 'bg-[#c8963e]',
  },
}

const POSITION_ORDER = { '1st': 1, '2nd': 2, '3rd': 3 }

export default function LiveScheduleSection({
  results = [],
  isAdmin = false,
  onPublishForEvent,
}) {
  const [activeDay, setActiveDay] = useState('Day 1')
  const [stageFilter, setStageFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [now, setNow] = useState(() => new Date())

  // Refresh live schedule status every 30 seconds
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [])

  // Index published results by eventId
  const resultsByEventId = useMemo(() => {
    const map = new Map()
    for (const r of results) {
      if (!map.has(r.eventId)) map.set(r.eventId, [])
      map.get(r.eventId).push(r)
    }
    for (const [, list] of map.entries()) {
      list.sort((a, b) => (POSITION_ORDER[a.position] || 99) - (POSITION_ORDER[b.position] || 99))
    }
    return map
  }, [results])

  const publishedEventIds = useMemo(
    () => new Set(resultsByEventId.keys()),
    [resultsByEventId],
  )

  // Compute Day events with live status
  const dayEvents = useMemo(() => {
    return SCHEDULE_EVENTS.filter((ev) => ev.day === activeDay).map((ev) => ({
      ...ev,
      status: getEventStatus(ev, publishedEventIds, now),
      publishedResults: resultsByEventId.get(ev.id) || [],
    }))
  }, [activeDay, publishedEventIds, resultsByEventId, now])

  // Live Happenings counts for the active day (excluding lunch breaks)
  const statusSummary = useMemo(() => {
    const competitive = dayEvents.filter((e) => e.category !== 'break')
    return {
      live: competitive.filter((e) => e.status === 'Live Now').length,
      completed: competitive.filter((e) => e.status === 'Completed').length,
      upcoming: competitive.filter((e) => e.status === 'Upcoming').length,
      total: competitive.length,
    }
  }, [dayEvents])

  // Stages available on the active day (Day 2 has no Off-Stage slot)
  const activeDayStages = useMemo(() => {
    const presentIds = new Set(dayEvents.map((e) => e.stageId))
    return STAGES.filter((s) => presentIds.has(s.id))
  }, [dayEvents])

  // Reset stageFilter if switching Day 1 -> Day 2 while 'off-stage' is selected
  useEffect(() => {
    if (stageFilter !== 'all' && !activeDayStages.some((s) => s.id === stageFilter)) {
      setStageFilter('all')
    }
  }, [activeDayStages, stageFilter])

  // Filter and group by Stage
  const stageGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = dayEvents.filter((ev) => {
      if (stageFilter !== 'all' && ev.stageId !== stageFilter) return false
      if (statusFilter !== 'all' && ev.status !== statusFilter) return false
      if (q) {
        const hay = `${ev.name} ${ev.stage} ${ev.venue} ${ev.time} ${ev.category}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return activeDayStages
      .map((stage) => ({
        stage,
        events: filtered.filter((ev) => ev.stageId === stage.id),
      }))
      .filter((group) => group.events.length > 0)
  }, [dayEvents, activeDayStages, stageFilter, statusFilter, query])

  return (
    <section
      id="schedule"
      className="relative scroll-mt-20 py-14 sm:py-20 bg-gradient-to-b from-[#f6efe2] via-[#efe4cf] to-[#f6efe2]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.24em] text-[#8e671c]">
            <CalendarDays className="h-3.5 w-3.5 text-[#c8963e]" />
            Live Happenings &amp; Stage Timings
          </span>
          <h2 className="mt-2.5 text-2xl sm:text-4xl font-bold tracking-tight text-[#2c1810]">
            Two-Day Arts Festival Schedule
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#663e24]">
            Complete stage-by-stage schedule for 03 &amp; 04 December 2026 across Samanvaya, Shyama,
            Haritha, Shwetha, Lohitha, and Off-Stage venues with live status indicators.
          </p>
          <KasavuDivider className="mt-5 w-full max-w-md" />

          {/* Day 1 / Day 2 Selector */}
          <div
            role="tablist"
            aria-label="Festival day selector"
            className="mt-7 inline-flex w-full sm:w-auto items-center rounded-2xl sm:rounded-full border border-[#c8963e]/45 bg-[#fbf7ef]/92 p-1 shadow-xs"
          >
            {DAYS.map((day) => {
              const selected = activeDay === day.id
              return (
                <button
                  key={day.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveDay(day.id)}
                  className={`relative flex-1 sm:flex-initial rounded-xl sm:rounded-full px-4 sm:px-6 py-2.5 text-center transition-colors cursor-pointer ${
                    selected ? 'text-[#fbf5e8]' : 'text-[#5b2d18] hover:text-[#2c1810]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="santhigiriScheduleDayPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl sm:rounded-full bg-[#4e140c] border border-[#c8963e]/65 shadow-sm"
                    />
                  )}
                  <span className="relative z-10 block font-display text-xs sm:text-sm font-bold">
                    {day.id}
                  </span>
                  <span
                    className={`relative z-10 block text-[11px] font-medium ${
                      selected ? 'text-[#e7c673]' : 'text-[#845930]'
                    }`}
                  >
                    {day.date}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Live Happenings Summary + Filters Panel */}
        <div className="mt-7 rounded-2xl kasavu-card p-4 sm:p-5 space-y-4">
          {/* Status Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-[#2c1810] text-[#f5d278] border-[#c8963e]'
                    : 'bg-[#fbf7ef] text-[#5b2d18] border-[#c8963e]/35 hover:border-[#c8963e]'
                }`}
              >
                <span>All ({statusSummary.total})</span>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === 'Live Now' ? 'all' : 'Live Now')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  statusFilter === 'Live Now'
                    ? 'bg-[#dc2626] text-white border-[#dc2626]'
                    : 'bg-[#dc2626]/10 text-[#b91c1c] border-[#dc2626]/30 hover:bg-[#dc2626]/18'
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                <span>Live Now ({statusSummary.live})</span>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === 'Completed' ? 'all' : 'Completed')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  statusFilter === 'Completed'
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : 'bg-[#059669]/10 text-[#065f46] border-[#059669]/30 hover:bg-[#059669]/18'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Completed ({statusSummary.completed})</span>
              </button>

              <button
                type="button"
                onClick={() => setStatusFilter(statusFilter === 'Upcoming' ? 'all' : 'Upcoming')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  statusFilter === 'Upcoming'
                    ? 'bg-[#8e671c] text-white border-[#8e671c]'
                    : 'bg-[#c8963e]/14 text-[#7c530e] border-[#c8963e]/35 hover:bg-[#c8963e]/22'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Upcoming ({statusSummary.upcoming})</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8e671c]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search event, stage, venue..."
                aria-label="Search schedule"
                className="w-full rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] py-2 pl-10 pr-4 text-xs sm:text-sm text-[#2c1810] placeholder:text-[#8c6748] focus:border-[#9e701e] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
              />
            </div>
          </div>

          {/* Stage Pills (horizontally scrollable on mobile) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 -mx-1 px-1">
            <button
              type="button"
              onClick={() => setStageFilter('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                stageFilter === 'all'
                  ? 'bg-[#4e140c] text-[#f5d278] border-[#c8963e]'
                  : 'bg-[#fbf7ef] text-[#5b2d18] border-[#c8963e]/30 hover:border-[#c8963e]'
              }`}
            >
              All Stages
            </button>
            {activeDayStages.map((stage) => {
              const selected = stageFilter === stage.id
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setStageFilter(stage.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#4e140c] text-[#f5d278] border-[#c8963e]'
                      : 'bg-[#fbf7ef] text-[#5b2d18] border-[#c8963e]/30 hover:border-[#c8963e]'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: selected ? '#f5d278' : stage.accent }}
                  />
                  <span>{stage.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Stage-Grouped Schedule Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeDay}-${stageFilter}-${statusFilter}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 space-y-6"
          >
            {stageGroups.length > 0 ? (
              stageGroups.map(({ stage, events }) => (
                <div
                  key={stage.id}
                  className="overflow-hidden rounded-2xl kasavu-card"
                >
                  {/* Stage Banner Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c8963e]/30 bg-gradient-to-r from-[#2c1810] via-[#3c190f] to-[#2c1810] px-4 py-3.5 sm:px-6 text-[#fbf5e8]">
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3 w-3 rotate-45 shrink-0 border border-[#f5d278]/70"
                        style={{ backgroundColor: stage.accent }}
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-[#fbf5e8]">
                          {stage.name}
                        </h3>
                        <p className="inline-flex items-center gap-1.5 text-xs text-[#e7c673]">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>Venue: {stage.venue}</span>
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full border border-[#e7c673]/35 bg-[#f6efe2]/10 px-3 py-1 text-[11px] font-semibold text-[#f3dfb0] tabular-nums">
                      {events.filter((e) => e.category !== 'break').length} Event
                      {events.filter((e) => e.category !== 'break').length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {/* Stage Event Slots */}
                  <ol className="divide-y divide-[#c8963e]/20">
                    {events.map((ev) => {
                      const isBreak = ev.category === 'break'
                      const badge = STATUS_BADGE[ev.status] || STATUS_BADGE.Upcoming

                      return (
                        <li
                          key={ev.id}
                          className={`px-4 py-3.5 sm:px-6 sm:py-4 transition-colors ${
                            isBreak
                              ? 'bg-[#efe4ce]/55'
                              : 'hover:bg-[#fbf7ef]/85'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
                            {/* Left: Time + Event Title + Category */}
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0">
                              <span className="inline-flex items-center gap-1.5 font-display text-xs sm:text-[13px] font-bold text-[#5a1e11] tabular-nums sm:w-[152px] shrink-0">
                                <Clock className="h-3.5 w-3.5 text-[#b78628] shrink-0" />
                                <span>{ev.time}</span>
                              </span>

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  {isBreak && (
                                    <Coffee className="h-4 w-4 text-[#8e671c] shrink-0" />
                                  )}
                                  <span
                                    className={`text-sm sm:text-base font-bold ${
                                      isBreak ? 'text-[#6c4427] italic' : 'text-[#2c1810]'
                                    }`}
                                  >
                                    {ev.name}
                                  </span>

                                  {!isBreak && (
                                    <span
                                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                        ev.category === 'group'
                                          ? 'bg-[#dc2626]/12 text-[#991b1b]'
                                          : 'bg-[#0d9488]/12 text-[#0f5c55]'
                                      }`}
                                    >
                                      {ev.category === 'group' ? 'Group' : 'Individual'}
                                    </span>
                                  )}
                                </div>

                                {/* Inline published podium preview if results exist */}
                                {ev.publishedResults.length > 0 && (
                                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#5d371e]">
                                    <span className="inline-flex items-center gap-1 font-bold text-[#8e671c]">
                                      <Trophy className="h-3 w-3" />
                                      Results:
                                    </span>
                                    {ev.publishedResults.map((res) => (
                                      <span key={res.id} className="inline-flex items-center gap-1">
                                        <strong className="text-[#2c1810]">{res.position}:</strong>{' '}
                                        <span>{res.department}</span>
                                        <span className="text-[#8e671c] tabular-nums">
                                          (+{res.score})
                                        </span>
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Right: Live Status Badge + Admin Quick Publish */}
                            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${badge.className}`}
                              >
                                <span className="relative flex h-2 w-2">
                                  {badge.dot && (
                                    <span
                                      className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${badge.dot}`}
                                    />
                                  )}
                                  <span
                                    className={`relative inline-flex h-2 w-2 rounded-full ${badge.solidDot}`}
                                  />
                                </span>
                                <span>{ev.status}</span>
                              </span>

                              {isAdmin && !isBreak && (
                                <button
                                  type="button"
                                  onClick={() => onPublishForEvent?.(ev.id)}
                                  className="inline-flex items-center gap-1 rounded-full border border-[#c8963e]/55 bg-[#4e140c] px-3 py-1 text-[11px] font-semibold text-[#f5d278] hover:bg-[#641b11] transition-colors cursor-pointer"
                                >
                                  <PlusCircle className="h-3 w-3" />
                                  <span>Publish</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                </div>
              ))
            ) : (
              <div className="rounded-2xl kasavu-card px-6 py-12 text-center">
                <CalendarDays className="mx-auto h-7 w-7 text-[#c8963e]" />
                <h3 className="mt-3 text-lg font-bold text-[#2c1810]">
                  No Schedule Slots Match Your Filter
                </h3>
                <p className="mt-1 text-sm text-[#6d452a]">
                  Clear the stage, status, or search filter to view all scheduled events.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStageFilter('all')
                    setStatusFilter('all')
                    setQuery('')
                  }}
                  className="mt-4 rounded-full bg-[#4e140c] px-5 py-2 text-xs font-semibold text-[#fbf5e8] hover:bg-[#641b11] cursor-pointer"
                >
                  Reset Schedule Filters
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
