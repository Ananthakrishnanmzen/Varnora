import React, { useMemo, useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Award,
  Download,
  Eye,
  Search,
  CalendarDays,
  MapPin,
  Loader2,
  X,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { DEPARTMENT_MAP, DEPARTMENT_NAMES } from '../data/festivalData'
import { useCertificateRosters } from '../hooks/useCertificateRosters'
import {
  downloadSingleCertificate,
  createCertificatePreviewUrl,
} from '../lib/certificateGenerator'
import { KasavuDivider } from './KeralaMotifs'

const POSITION_ORDER = { '1st': 1, '2nd': 2, '3rd': 3 }
const POSITION_WORD = { '1st': 'First Place', '2nd': 'Second Place', '3rd': 'Third Place' }

const POSITION_BADGE = {
  '1st': 'bg-gradient-to-br from-[#f5d278] to-[#b78628] text-[#2c1810] border-[#a57420]',
  '2nd': 'bg-gradient-to-br from-[#e5e7eb] to-[#9ca3af] text-[#1f2937] border-[#9ca3af]',
  '3rd': 'bg-gradient-to-br from-[#f2ba8c] to-[#b45309] text-[#fffbeb] border-[#b45309]',
}

/**
 * Public Student Winner Certificate Section (No Login Required).
 * Strictly hidden unless Admin turns Public Certificates ON in `public.festival_settings`.
 * Displays ONLY verified (checked === true) winner names approved by the Certificate Desk
 * in `public.certificate_rosters`, in strict read-only mode (Preview & Download PDF only).
 */
export default function PublicCertificateSection({
  visible = false,
  results = [],
  onNotify,
}) {
  const [eventFilter, setEventFilter] = useState('all')
  const [deptFilter, setDeptFilter] = useState('all')
  const [positionFilter, setPositionFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [busyKey, setBusyKey] = useState(null)
  const [previewState, setPreviewState] = useState(null)

  const { rosters } = useCertificateRosters(visible)

  useEffect(() => {
    return () => {
      if (previewState?.url) URL.revokeObjectURL(previewState.url)
    }
  }, [previewState])

  useEffect(() => {
    if (!previewState) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') setPreviewState(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [previewState])

  // Build read-only list of ONLY verified (green-checked) winner certificates
  const verifiedCertificates = useMemo(() => {
    const items = []
    for (const res of results) {
      const roster = rosters[String(res.id)]
      if (!Array.isArray(roster) || roster.length === 0) continue

      roster.forEach((member, idx) => {
        if (!member?.checked || !member?.name) return
        items.push({
          key: `${res.id}__${idx}`,
          eventId: res.eventId,
          eventName: res.eventName,
          category: res.category,
          position: res.position,
          department: res.department,
          winnerName: member.name,
          stage: res.stage,
          venue: res.venue,
          day: res.day,
          date: res.date,
        })
      })
    }
    return items
  }, [results, rosters])

  const availableEvents = useMemo(() => {
    const set = new Set(verifiedCertificates.map((c) => c.eventName))
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [verifiedCertificates])

  const filteredCertificates = useMemo(() => {
    const q = query.trim().toLowerCase()
    return verifiedCertificates.filter((item) => {
      if (eventFilter !== 'all' && item.eventName !== eventFilter) return false
      if (deptFilter !== 'all' && item.department !== deptFilter) return false
      if (positionFilter !== 'all' && item.position !== positionFilter) return false
      if (q) {
        const hay = `${item.winnerName} ${item.eventName} ${item.department} ${item.position}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [verifiedCertificates, eventFilter, deptFilter, positionFilter, query])

  const eventGroups = useMemo(() => {
    const map = new Map()
    for (const item of filteredCertificates) {
      const groupKey = `${item.eventId || item.eventName}__${item.date}`
      if (!map.has(groupKey)) {
        map.set(groupKey, {
          key: groupKey,
          eventName: item.eventName,
          category: item.category,
          day: item.day,
          date: item.date,
          stage: item.stage,
          venue: item.venue,
          items: [],
        })
      }
      map.get(groupKey).items.push(item)
    }

    return Array.from(map.values())
      .map((grp) => ({
        ...grp,
        items: [...grp.items].sort((a, b) => {
          const posDiff = (POSITION_ORDER[a.position] || 99) - (POSITION_ORDER[b.position] || 99)
          if (posDiff !== 0) return posDiff
          return a.winnerName.localeCompare(b.winnerName)
        }),
      }))
      .sort((a, b) => a.eventName.localeCompare(b.eventName))
  }, [filteredCertificates])

  if (!visible) return null

  const handleDownload = async (item) => {
    setBusyKey(item.key)
    try {
      const filename = await downloadSingleCertificate({
        winnerName: item.winnerName,
        position: item.position,
        eventName: item.eventName,
      })
      onNotify?.(`Certificate downloaded (${filename})`)
    } catch (err) {
      onNotify?.(err?.message || 'Unable to download certificate PDF.', 'error')
    } finally {
      setBusyKey(null)
    }
  }

  const handlePreview = async (item) => {
    setBusyKey(`preview-${item.key}`)
    try {
      const url = await createCertificatePreviewUrl({
        winnerName: item.winnerName,
        position: item.position,
        eventName: item.eventName,
      })
      setPreviewState((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url)
        return {
          url,
          title: `${item.eventName} — ${POSITION_WORD[item.position] || item.position} — ${item.winnerName}`,
          item,
        }
      })
    } catch (err) {
      onNotify?.(err?.message || 'Unable to preview certificate.', 'error')
    } finally {
      setBusyKey(null)
    }
  }

  return (
    <section
      id="public-certificates"
      aria-label="Download Your VARNORA 2026 Certificate"
      className="relative scroll-mt-20 py-14 sm:py-20 bg-gradient-to-b from-[#f6efe2] via-[#f2e6cf] to-[#f6efe2]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#059669]/35 bg-[#059669]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#065f46]">
            <Sparkles className="h-3.5 w-3.5" />
            Official Winner Certificates Live
          </span>

          <h2 className="mt-3 text-2xl sm:text-4xl font-bold tracking-tight text-[#2c1810]">
            Download Your Certificate
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-[#663e24]">
            Search your name or event below to preview and download your official verified VARNORA
            2026 Certificate of Achievement — no login required.
          </p>
          <KasavuDivider className="mt-5 w-full max-w-md" />
        </div>

        {/* Student Search & Filter Bar */}
        <div className="mt-7 rounded-2xl kasavu-card p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8e671c]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your name or event..."
                aria-label="Search your certificate by name or event"
                className="w-full rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] py-2.5 pl-10 pr-4 text-xs sm:text-sm text-[#2c1810] placeholder:text-[#8d6b4c] focus:border-[#9e701e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
              />
            </div>

            <select
              aria-label="Filter by event"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
            >
              <option value="all">All Events ({availableEvents.length})</option>
              {availableEvents.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
            >
              <option value="all">All 6 Departments</option>
              {DEPARTMENT_NAMES.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by position"
              value={positionFilter}
              onChange={(e) => setPositionFilter(e.target.value)}
              className="rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
            >
              <option value="all">All Positions (1st / 2nd / 3rd)</option>
              <option value="1st">1st Place (First)</option>
              <option value="2nd">2nd Place (Second)</option>
              <option value="3rd">3rd Place (Third)</option>
            </select>
          </div>

          <div className="mt-3 pt-3 border-t border-[#c8963e]/20 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b4227]">
            <span>
              Showing{' '}
              <strong className="text-[#2c1810] tabular-nums">{filteredCertificates.length}</strong>{' '}
              verified certificate{filteredCertificates.length === 1 ? '' : 's'} across{' '}
              <strong className="text-[#2c1810] tabular-nums">{eventGroups.length}</strong> event
              {eventGroups.length === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#065f46]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified by VARNORA Certificate Committee
            </span>
          </div>
        </div>

        {/* Event-Wise Verified Certificates */}
        {eventGroups.length > 0 ? (
          <div className="mt-7 space-y-5">
            {eventGroups.map((group) => (
              <article key={group.key} className="overflow-hidden rounded-2xl kasavu-card">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8963e]/30 bg-gradient-to-r from-[#2c1810] via-[#40180e] to-[#2c1810] px-4 py-3.5 sm:px-6 text-[#fbf5e8]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-[#fbf5e8]">
                        {group.eventName}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          group.category === 'group'
                            ? 'bg-[#dc2626]/25 text-[#fecaca] border border-[#f87171]/35'
                            : 'bg-[#0d9488]/25 text-[#99f6e4] border border-[#2dd4bf]/35'
                        }`}
                      >
                        {group.category === 'group' ? 'Group' : 'Individual'}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] sm:text-xs text-[#e7d4b3]/85">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5 text-[#e7c673]" />
                        <span>
                          {group.day} • {group.date}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#e7c673]" />
                        <span>
                          {group.stage} • {group.venue}
                        </span>
                      </span>
                    </div>
                  </div>

                  <span className="rounded-full border border-[#e7c673]/35 bg-[#f6efe2]/10 px-3 py-1 text-[11px] font-semibold text-[#f3dfb0] tabular-nums">
                    {group.items.length} Winner{group.items.length === 1 ? '' : 's'}
                  </span>
                </div>

                <ul className="divide-y divide-[#c8963e]/20">
                  {group.items.map((item) => {
                    const deptInfo = DEPARTMENT_MAP[item.department]
                    const posBadge = POSITION_BADGE[item.position] || POSITION_BADGE['3rd']
                    const isDownloading = busyKey === item.key
                    const isPreviewing = busyKey === `preview-${item.key}`

                    return (
                      <li
                        key={item.key}
                        className="px-4 py-3 sm:px-6 sm:py-3.5 hover:bg-[#fbf7ef]/85 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start sm:items-center gap-3 min-w-0">
                            <span
                              className={`inline-flex h-8 w-11 shrink-0 items-center justify-center rounded-lg border font-display text-xs font-bold shadow-xs ${posBadge}`}
                            >
                              {item.position}
                            </span>

                            <div className="min-w-0">
                              <p className="text-sm sm:text-base font-bold text-[#2c1810] truncate">
                                {item.winnerName}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                                <span
                                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                                  style={{
                                    backgroundColor: `${deptInfo?.accent || '#c8963e'}18`,
                                    color: deptInfo?.accent || '#5b2d18',
                                  }}
                                >
                                  <span
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: deptInfo?.accent || '#c8963e' }}
                                  />
                                  {item.department}
                                </span>
                                <span className="text-[11px] font-medium text-[#7b522c]">
                                  {POSITION_WORD[item.position] || item.position}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={isPreviewing || isDownloading}
                              onClick={() => handlePreview(item)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#c8963e]/50 bg-[#fbf7ef] px-3.5 py-1.5 text-xs font-semibold text-[#4e140c] hover:bg-[#efe4ce] disabled:opacity-60 transition-colors cursor-pointer"
                            >
                              {isPreviewing ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Eye className="h-3.5 w-3.5 text-[#9e701e]" />
                              )}
                              <span>Preview</span>
                            </button>

                            <button
                              type="button"
                              disabled={isDownloading || isPreviewing}
                              onClick={() => handleDownload(item)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#4e140c] px-4 py-1.5 text-xs font-semibold text-[#fbf5e8] border border-[#c8963e]/65 hover:bg-[#641a10] disabled:opacity-60 transition-colors cursor-pointer"
                            >
                              {isDownloading ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#e7c673]" />
                              ) : (
                                <Download className="h-3.5 w-3.5 text-[#e7c673]" />
                              )}
                              <span>Download Certificate</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl kasavu-card px-6 py-12 text-center">
            <Award className="mx-auto h-8 w-8 text-[#c8963e]" />
            <h3 className="mt-3 text-lg font-bold text-[#2c1810]">
              {verifiedCertificates.length === 0
                ? 'Verified Certificates Coming Soon'
                : 'No Matching Certificates Found'}
            </h3>
            <p className="mt-1 text-sm text-[#6d452a]">
              {verifiedCertificates.length === 0
                ? 'Certificates appear here as soon as the Certificate Desk finishes verifying winner names.'
                : 'Try clearing your search or switching back to All Events.'}
            </p>
            {verifiedCertificates.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setEventFilter('all')
                  setDeptFilter('all')
                  setPositionFilter('all')
                  setQuery('')
                }}
                className="mt-4 rounded-full bg-[#4e140c] px-5 py-2 text-xs font-semibold text-[#fbf5e8] hover:bg-[#641a10] cursor-pointer"
              >
                Reset Search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Portaled Live Certificate PDF Preview Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {previewState && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPreviewState(null)}
                className="fixed inset-0 z-[90] flex items-center justify-center bg-[#1a0f0a]/80 p-3 sm:p-6 backdrop-blur-sm"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Certificate PDF Preview"
                  initial={{ opacity: 0, scale: 0.96, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 12 }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-col w-full max-w-5xl h-[88vh] overflow-hidden rounded-3xl border border-[#c8963e]/65 bg-[#fbf7ef] shadow-2xl"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#c8963e]/35 bg-[#2c1810] px-4 py-3 sm:px-6 text-[#fbf5e8]">
                    <div className="min-w-0">
                      <p className="font-display text-[10px] uppercase tracking-[0.2em] text-[#e7c673]">
                        Official VARNORA 2026 Certificate
                      </p>
                      <h3 className="text-sm sm:text-base font-bold truncate">
                        {previewState.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDownload(previewState.item)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-4 py-1.5 text-xs font-bold text-[#241109] hover:bg-[#e0b25c] cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewState(null)}
                        aria-label="Close preview"
                        className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-[#e7c673]/35 bg-[#f6efe2]/10 text-[#f5d278] hover:bg-[#f6efe2]/20 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 bg-[#2b211c]">
                    <iframe
                      src={`${previewState.url}#view=Fit`}
                      title={previewState.title}
                      className="h-full w-full border-0"
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  )
}
