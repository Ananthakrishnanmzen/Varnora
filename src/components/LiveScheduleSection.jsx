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

const SCHEDULE_TABS = [
  { id: 'Day 1', title: 'Day 1', subtitle: '03 Dec 2026' },
  { id: 'Day 2', title: 'Day 2', subtitle: '04 Dec 2026' },
  { id: 'Offstage', title: 'Offstage', subtitle: '30 Nov – 01 Dec' },
]

const OFFSTAGE_GROUPS = [
  {
    id: 'offstage-day-1',
    subDay: 'Day 1',
    name: 'Offstage • Day 1',
    dateLabel: '30 November 2026',
    accent: '#059669',
  },
  {
    id: 'offstage-day-2',
    subDay: 'Day 2',
    name: 'Offstage • Day 2',
    dateLabel: '01 December 2026',
    accent: '#0d9488',
  },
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
  const [activeTab, setActiveTab] = useState('Day 1')
  const [stageFilter, setStageFilter] = useState('all')
  const [venueFilter, setVenueFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [now, setNow] = useState(() => new Date())

  const isOffstageTab = activeTab === 'Offstage'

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

  // Compute events for the selected tab with live status
  const tabEvents = useMemo(() => {
    return SCHEDULE_EVENTS.filter((ev) => ev.day === activeTab).map((ev) => ({
      ...ev,
      status: getEventStatus(ev, publishedEventIds, now),
      publishedResults: resultsByEventId.get(ev.id) || [],
    }))
  }, [activeTab, publishedEventIds, resultsByEventId, now])

  // Live Happenings counts for the selected tab (excluding lunch breaks)
  const statusSummary = useMemo(() => {
    const competitive = tabEvents.filter((e) => e.category !== 'break')
    return {
      live: competitive.filter((e) => e.status === 'Live Now').length,
      completed: competitive.filter((e) => e.status === 'Completed').length,
      upcoming: competitive.filter((e) => e.status === 'Upcoming').length,
      total: competitive.length,
    }
  }, [tabEvents])

  // Stages available on Day 1 / Day 2
  const activeDayStages = useMemo(() => {
    if (isOffstageTab) return []
    const presentIds = new Set(tabEvents.map((e) => e.stageId))
    return STAGES.filter((s) => presentIds.has(s.id))
  }, [tabEvents, isOffstageTab])

  // Venues available on Offstage tab (Seminar Hall, Class Room, Chapel Square)
  const offstageVenues = useMemo(() => {
    if (!isOffstageTab) return []
    return Array.from(new Set(tabEvents.map((e) => e.venue)))
  }, [tabEvents, isOffstageTab])

  // Keep secondary filter valid when switching tabs
  useEffect(() => {
    if (isOffstageTab) {
      setStageFilter('all')
    } else {
      setVenueFilter('all')
      if (stageFilter !== 'all' && !activeDayStages.some((s) => s.id === stageFilter)) {
        setStageFilter('all')
      }
    }
  }, [isOffstageTab, activeDayStages, stageFilter])

  // Filter and group into cards (by Offstage Day 1 / Day 2 OR by Stage)
  const displayGroups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = tabEvents.filter((ev) => {
      if (!isOffstageTab && stageFilter !== 'all' && ev.stageId !== stageFilter) return false
      if (isOffstageTab && venueFilter !== 'all' && ev.venue !== venueFilter) return false
      if (statusFilter !== 'all' && ev.status !== statusFilter) return false
      if (q) {
        const hay = `${ev.name} ${ev.stage} ${ev.venue} ${ev.date} ${ev.time} ${ev.category}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    if (isOffstageTab) {
      return OFFSTAGE_GROUPS.map((grp) => ({
        id: grp.id,
        title: grp.name,
        subtitle: grp.dateLabel,
        accent: grp.accent,
        showVenuePerRow: true,
        events: filtered.filter((ev) => ev.subDay === grp.subDay),
      })).filter((g) => g.events.length > 0)
    }

    return activeDayStages
      .map((stage) => ({
        id: stage.id,
        title: stage.name,
        subtitle: `Venue: ${stage.venue}`,
        accent: stage.accent,
        showVenuePerRow: false,
        events: filtered.filter((ev) => ev.stageId === stage.id),
      }))
      .filter((group) => group.events.length > 0)
  }, [tabEvents, isOffstageTab, activeDayStages, stageFilter, venueFilter, statusFilter, query])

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
            Arts Festival Schedule
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#663e24]">
            Complete schedule across Day 1 (03 Dec), Day 2 (04 Dec), and Offstage minor events
            (30 Nov &amp; 01 Dec) with live status indicators and official published results.
          </p>
          <KasavuDivider className="mt-5 w-full max-w-md" />

          {/* Day 1 / Day 2 / Offstage Selector */}
          <div
            role="tablist"
            aria-label="Festival schedule category selector"
            className="mt-7 grid grid-cols-3 sm:inline-flex w-full sm:w-auto items-center rounded-2xl sm:rounded-full border border-[#c8963e]/45 bg-[#fbf7ef]/92 p-1 shadow-xs"
          >
            {SCHEDULE_TABS.map((tab) => {
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative rounded-xl sm:rounded-full px-2 sm:px-6 py-2.5 text-center transition-colors cursor-pointer ${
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
                    {tab.title}
                  </span>
                  <span
                    className={`relative z-10 block text-[10px] sm:text-[11px] font-medium ${
                      selected ? 'text-[#e7c673]' : 'text-[#845930]'
                    }`}
                  >
                    {tab.subtitle}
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
                placeholder={
                  isOffstageTab
                    ? 'Search offstage event or venue...'
                    : 'Search event, stage, venue...'
                }
                aria-label="Search schedule"
                className="w-full rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] py-2 pl-10 pr-4 text-xs sm:text-sm text-[#2c1810] placeholder:text-[#8c6748] focus:border-[#9e701e] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
              />
            </div>
          </div>

          {/* Stage Pills (Day 1 & Day 2) OR Venue Pills (Offstage) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 -mx-1 px-1">
            {isOffstageTab ? (
              <>
                <button
                  type="button"
                  onClick={() => setVenueFilter('all')}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    venueFilter === 'all'
                      ? 'bg-[#4e140c] text-[#f5d278] border-[#c8963e]'
                      : 'bg-[#fbf7ef] text-[#5b2d18] border-[#c8963e]/30 hover:border-[#c8963e]'
                  }`}
                >
                  All Offstage Venues
                </button>
                {offstageVenues.map((venue) => {
                  const selected = venueFilter === venue
                  return (
                    <button
                      key={venue}
                      type="button"
                      onClick={() => setVenueFilter(venue)}
                      className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#4e140c] text-[#f5d278] border-[#c8963e]'
                          : 'bg-[#fbf7ef] text-[#5b2d18] border-[#c8963e]/30 hover:border-[#c8963e]'
                      }`}
                    >
                      <MapPin className="h-3 w-3" />
                      <span>{venue}</span>
                    </button>
                  )
                })}
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>

        {/* Grouped Schedule Cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${stageFilter}-${venueFilter}-${statusFilter}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 space-y-6"
          >
            {displayGroups.length > 0 ? (
              displayGroups.map((group) => (
                <div
                  key={group.id}
                  className="overflow-hidden rounded-2xl kasavu-card"
                >
                  {/* Group Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#c8963e]/30 bg-gradient-to-r from-[#2c1810] via-[#3c190f] to-[#2c1810] px-4 py-3.5 sm:px-6 text-[#fbf5e8]">
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3 w-3 rotate-45 shrink-0 border border-[#f5d278]/70"
                        style={{ backgroundColor: group.accent }}
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-[#fbf5e8]">
                          {group.title}
                        </h3>
                        <p className="inline-flex items-center gap-1.5 text-xs text-[#e7c673]">
                          {group.showVenuePerRow ? (
                            <CalendarDays className="h-3.5 w-3.5" />
                          ) : (
                            <MapPin className="h-3.5 w-3.5" />
                          )}
                          <span>{group.subtitle}</span>
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full border border-[#e7c673]/35 bg-[#f6efe2]/10 px-3 py-1 text-[11px] font-semibold text-[#f3dfb0] tabular-nums">
                      {group.events.filter((e) => e.category !== 'break').length} Event
                      {group.events.filter((e) => e.category !== 'break').length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {/* Event Rows */}
                  <ol className="divide-y divide-[#c8963e]/20">
                    {group.events.map((ev) => {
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
                            {/* Left: Time + Event Title + Category (+ Venue on Offstage rows) */}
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

                                  {group.showVenuePerRow && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#c8963e]/35 bg-[#f6efe2] px-2.5 py-0.5 text-[10px] font-semibold text-[#6a3f22]">
                                      <MapPin className="h-3 w-3 text-[#b78628]" />
                                      <span>{ev.venue}</span>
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
                  Clear the stage, venue, status, or search filter to view all scheduled events.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStageFilter('all')
                    setVenueFilter('all')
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
