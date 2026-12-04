import React, { useMemo, useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Award,
  Download,
  Eye,
  Search,
  LogOut,
  FileText,
  Pencil,
  Check,
  X,
  CalendarDays,
  MapPin,
  Hash,
  Loader2,
  Printer,
  UserPlus,
  Trash2,
  RotateCcw,
  Users,
  Database,
  HardDrive,
  AlertCircle,
  CheckCircle2,
  Circle,
} from 'lucide-react'
import { DEPARTMENT_MAP, DEPARTMENT_NAMES } from '../data/festivalData'
import { useCertificateRosters } from '../hooks/useCertificateRosters'
import {
  splitWinnerNames,
  downloadSingleCertificate,
  downloadBulkCertificates,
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

function defaultEntriesForResult(res) {
  return splitWinnerNames(res.participants).map((name) => ({ name, checked: false }))
}

export default function CertificateCenter({
  visible = false,
  userEmail = '',
  results = [],
  onLogout,
  onNotify,
}) {
  const [dayFilter, setDayFilter] = useState('all')
  const [eventFilter, setEventFilter] = useState('all')
  const [deptFilter, setDeptFilter] = useState('all')
  const [positionFilter, setPositionFilter] = useState('all')
  const [checkFilter, setCheckFilter] = useState('all') // 'all' | 'pending' | 'checked'
  const [query, setQuery] = useState('')

  // Separate Supabase `certificate_rosters` table sync (with localStorage fallback)
  // Stores both certificate-only names AND teacher verified/downloaded checkmarks
  const {
    rosters: customRosters,
    rosterSyncMode,
    rosterSyncError,
    savingResultId,
    saveRoster,
    resetRoster,
  } = useCertificateRosters(visible)

  const [addInputs, setAddInputs] = useState({})
  const [editingTarget, setEditingTarget] = useState(null) // { resultId, index }
  const [draftName, setDraftName] = useState('')
  const addInputRefs = useRef({})

  const [busyKey, setBusyKey] = useState(null)
  const [previewState, setPreviewState] = useState(null) // { url, title, entry, key, rank, memberIdx }

  useEffect(() => {
    return () => {
      if (previewState?.url) {
        URL.revokeObjectURL(previewState.url)
      }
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

  const getEntriesForResult = (res) => {
    const custom = customRosters[String(res.id)]
    if (Array.isArray(custom) && custom.length > 0) {
      return custom
    }
    return defaultEntriesForResult(res)
  }

  const availableEvents = useMemo(() => {
    const set = new Set(results.map((r) => r.eventName))
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [results])

  // Build enriched result entries with `{ name, checked }` member lists
  const enrichedResults = useMemo(() => {
    return results.map((res) => {
      const idStr = String(res.id)
      const hasCustom = Array.isArray(customRosters[idStr]) && customRosters[idStr].length > 0
      const entries = hasCustom ? customRosters[idStr] : defaultEntriesForResult(res)
      const checkedCount = entries.filter((m) => m.checked).length
      const pendingCount = entries.length - checkedCount
      return {
        ...res,
        hasCustomRoster: hasCustom,
        entries,
        checkedCount,
        pendingCount,
      }
    })
  }, [results, customRosters])

  const globalTotals = useMemo(() => {
    let total = 0
    let checked = 0
    for (const r of enrichedResults) {
      total += r.entries.length
      checked += r.checkedCount
    }
    return { total, checked, pending: total - checked }
  }, [enrichedResults])

  // Apply filters (including Checked / Pending status filter)
  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = []

    for (const res of enrichedResults) {
      if (dayFilter !== 'all' && res.day !== dayFilter) continue
      if (eventFilter !== 'all' && res.eventName !== eventFilter) continue
      if (deptFilter !== 'all' && res.department !== deptFilter) continue
      if (positionFilter !== 'all' && res.position !== positionFilter) continue

      const allNamesText = res.entries.map((m) => m.name).join(' ')
      if (q) {
        const hay = `${res.eventName} ${res.department} ${res.chestNumbers} ${res.position} ${res.participants} ${allNamesText}`.toLowerCase()
        if (!hay.includes(q)) continue
      }

      const visibleMembers = res.entries
        .map((member, originalIndex) => ({ ...member, originalIndex }))
        .filter((m) => {
          if (checkFilter === 'checked') return m.checked
          if (checkFilter === 'pending') return !m.checked
          return true
        })

      if (visibleMembers.length === 0) continue

      list.push({
        ...res,
        visibleMembers,
      })
    }

    return list
  }, [enrichedResults, dayFilter, eventFilter, deptFilter, positionFilter, checkFilter, query])

  // Group filtered result blocks event-wise
  const eventGroups = useMemo(() => {
    const map = new Map()
    for (const res of filteredResults) {
      const groupKey = `${res.eventId || res.eventName}__${res.date}`
      if (!map.has(groupKey)) {
        map.set(groupKey, {
          key: groupKey,
          eventName: res.eventName,
          category: res.category,
          day: res.day,
          date: res.date,
          stage: res.stage,
          venue: res.venue,
          ranks: [],
        })
      }
      map.get(groupKey).ranks.push(res)
    }

    return Array.from(map.values())
      .map((grp) => {
        const sortedRanks = [...grp.ranks].sort(
          (a, b) => (POSITION_ORDER[a.position] || 99) - (POSITION_ORDER[b.position] || 99),
        )
        const totalVisible = sortedRanks.reduce((acc, r) => acc + r.visibleMembers.length, 0)
        const checkedVisible = sortedRanks.reduce(
          (acc, r) => acc + r.visibleMembers.filter((m) => m.checked).length,
          0,
        )
        const pendingVisible = totalVisible - checkedVisible
        return {
          ...grp,
          ranks: sortedRanks,
          totalVisible,
          checkedVisible,
          pendingVisible,
        }
      })
      .sort((a, b) => a.eventName.localeCompare(b.eventName))
  }, [filteredResults])

  const filteredDownloads = useMemo(() => {
    const all = []
    const pending = []
    for (const grp of eventGroups) {
      for (const rank of grp.ranks) {
        for (const member of rank.visibleMembers) {
          const item = {
            winnerName: member.name,
            position: rank.position,
            eventName: rank.eventName,
            rank,
            memberIndex: member.originalIndex,
            checked: member.checked,
          }
          all.push(item)
          if (!member.checked) pending.push(item)
        }
      }
    }
    return { all, pending }
  }, [eventGroups])

  if (!visible) return null

  // =================================================================
  // Certificate-Only Member & Checkmark Management (Supabase `certificate_rosters`)
  // =================================================================
  const handleToggleCheck = async (rank, memberIndex) => {
    const current = getEntriesForResult(rank)
    const target = current[memberIndex]
    if (!target) return

    const nextChecked = !target.checked
    const nextList = current.map((item, idx) =>
      idx === memberIndex ? { ...item, checked: nextChecked } : item,
    )

    const res = await saveRoster(rank.id, nextList)
    if (!res.ok) {
      onNotify?.(`Could not save checkmark to Supabase: ${res.error}`, 'error')
    }
  }

  const handleToggleRankAllChecks = async (rank, targetChecked) => {
    const current = getEntriesForResult(rank)
    const nextList = current.map((item) => ({ ...item, checked: targetChecked }))
    const res = await saveRoster(rank.id, nextList)
    if (!res.ok) {
      onNotify?.(`Could not update checkmarks in Supabase: ${res.error}`, 'error')
    } else {
      onNotify?.(
        targetChecked
          ? `Marked all ${nextList.length} names in ${rank.eventName} (${rank.position}) as verified.`
          : `Unchecked all names in ${rank.eventName} (${rank.position}).`,
      )
    }
  }

  const markMembersCheckedAfterDownload = async (itemsToMark) => {
    // Group downloaded member indices by rank.id so we do 1 clean upsert per rank
    const byRank = new Map()
    for (const it of itemsToMark) {
      if (!it.rank) continue
      const key = String(it.rank.id)
      if (!byRank.has(key)) {
        byRank.set(key, { rank: it.rank, indices: new Set() })
      }
      byRank.get(key).indices.add(it.memberIndex)
    }

    for (const { rank, indices } of byRank.values()) {
      const current = getEntriesForResult(rank)
      let changed = false
      const nextList = current.map((entry, idx) => {
        if (indices.has(idx) && !entry.checked) {
          changed = true
          return { ...entry, checked: true }
        }
        return entry
      })
      if (changed) {
        await saveRoster(rank.id, nextList)
      }
    }
  }

  const handleAddMembers = async (res) => {
    const rawText = (addInputs[res.id] || '').trim()
    if (!rawText) return

    const newNames = rawText
      .split(/\s*[,\n;]\s*/)
      .map((n) => n.trim())
      .filter(Boolean)

    if (!newNames.length) return

    const current = getEntriesForResult(res)
    const nextList = [...current, ...newNames.map((name) => ({ name, checked: false }))]

    setAddInputs((prev) => ({ ...prev, [res.id]: '' }))
    setTimeout(() => addInputRefs.current[res.id]?.focus(), 20)

    const saveRes = await saveRoster(res.id, nextList)
    if (!saveRes.ok) {
      onNotify?.(`Could not save to Supabase: ${saveRes.error}`, 'error')
      return
    }
    const dest = saveRes.mode === 'realtime' ? 'Supabase database' : 'browser storage'
    onNotify?.(
      newNames.length === 1
        ? `Saved "${newNames[0]}" to ${dest} (certificate only).`
        : `Saved ${newNames.length} names to ${dest} (certificate only).`,
    )
  }

  const startEditMember = (resultId, index, currentName) => {
    setEditingTarget({ resultId, index })
    setDraftName(currentName)
  }

  const saveEditMember = async (res) => {
    if (!editingTarget) return
    const trimmed = draftName.trim()
    const editIdx = editingTarget.index
    setEditingTarget(null)
    if (!trimmed) return

    const current = [...getEntriesForResult(res)]
    if (!current[editIdx]) return
    current[editIdx] = { ...current[editIdx], name: trimmed }

    const saveRes = await saveRoster(res.id, current)
    if (!saveRes.ok) {
      onNotify?.(`Could not save name to Supabase: ${saveRes.error}`, 'error')
    } else if (saveRes.mode === 'realtime') {
      onNotify?.(`Saved "${trimmed}" to Supabase database (certificate only).`)
    }
  }

  const handleRemoveMember = async (res, index) => {
    const current = getEntriesForResult(res)
    if (current.length <= 1) {
      onNotify?.('Keep at least one name or click the edit icon to rename it.', 'error')
      return
    }
    const nextList = current.filter((_, i) => i !== index)
    if (editingTarget?.resultId === res.id) {
      setEditingTarget(null)
    }
    const saveRes = await saveRoster(res.id, nextList)
    if (!saveRes.ok) {
      onNotify?.(`Could not update Supabase: ${saveRes.error}`, 'error')
    }
  }

  const handleResetRoster = async (resultId) => {
    setEditingTarget(null)
    const resetRes = await resetRoster(resultId)
    if (!resetRes.ok) {
      onNotify?.(`Could not reset in Supabase: ${resetRes.error}`, 'error')
    } else {
      onNotify?.('Restored original published name(s) for this result.')
    }
  }

  // =================================================================
  // PDF Generation & Preview Handlers (Auto-checks downloaded names)
  // =================================================================
  const handleDownloadSingle = async (key, entry, rank, memberIndex) => {
    setBusyKey(key)
    try {
      const filename = await downloadSingleCertificate(entry)
      if (rank != null && typeof memberIndex === 'number') {
        await markMembersCheckedAfterDownload([{ rank, memberIndex }])
      }
      onNotify?.(`Downloaded ${filename} & marked as checked.`)
    } catch (err) {
      onNotify?.(err?.message || 'Unable to generate certificate PDF.', 'error')
    } finally {
      setBusyKey(null)
    }
  }

  const handlePreviewSingle = async (key, entry, rank, memberIndex) => {
    setBusyKey(`preview-${key}`)
    try {
      const url = await createCertificatePreviewUrl(entry)
      setPreviewState((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url)
        return {
          url,
          title: `${entry.eventName} — ${POSITION_WORD[entry.position] || entry.position} — ${entry.winnerName}`,
          entry,
          key,
          rank,
          memberIndex,
        }
      })
    } catch (err) {
      onNotify?.(err?.message || 'Unable to preview certificate.', 'error')
    } finally {
      setBusyKey(null)
    }
  }

  const handleDownloadRankPack = async (rank, pendingOnly = false) => {
    const key = `rank-${pendingOnly ? 'pending-' : ''}${rank.id}`
    const targetMembers = pendingOnly
      ? rank.visibleMembers.filter((m) => !m.checked)
      : rank.visibleMembers
    if (!targetMembers.length) return

    setBusyKey(key)
    try {
      const entries = targetMembers.map((m) => ({
        winnerName: m.name,
        position: rank.position,
        eventName: rank.eventName,
      }))
      const filename = await downloadBulkCertificates(
        entries,
        `${rank.eventName}_${rank.position}_${rank.department}`,
      )
      await markMembersCheckedAfterDownload(
        targetMembers.map((m) => ({ rank, memberIndex: m.originalIndex })),
      )
      onNotify?.(`Downloaded ${entries.length} certificate(s) & marked as checked (${filename}).`)
    } catch (err) {
      onNotify?.(err?.message || 'Unable to generate certificates PDF.', 'error')
    } finally {
      setBusyKey(null)
    }
  }

  const handleDownloadEventPack = async (group, pendingOnly = false) => {
    const key = `event-${pendingOnly ? 'pending-' : ''}${group.key}`
    const itemsToDownload = []
    for (const rank of group.ranks) {
      for (const m of rank.visibleMembers) {
        if (pendingOnly && m.checked) continue
        itemsToDownload.push({
          winnerName: m.name,
          position: rank.position,
          eventName: rank.eventName,
          rank,
          memberIndex: m.originalIndex,
        })
      }
    }
    if (!itemsToDownload.length) return

    setBusyKey(key)
    try {
      const filename = await downloadBulkCertificates(
        itemsToDownload.map(({ winnerName, position, eventName }) => ({
          winnerName,
          position,
          eventName,
        })),
        pendingOnly ? `${group.eventName}_Pending` : group.eventName,
      )
      await markMembersCheckedAfterDownload(itemsToDownload)
      onNotify?.(
        `Downloaded ${itemsToDownload.length} certificate${itemsToDownload.length === 1 ? '' : 's'} & marked as checked (${filename}).`,
      )
    } catch (err) {
      onNotify?.(err?.message || 'Unable to generate event certificates PDF.', 'error')
    } finally {
      setBusyKey(null)
    }
  }

  const handleDownloadFilteredBulk = async (pendingOnly = false) => {
    const items = pendingOnly ? filteredDownloads.pending : filteredDownloads.all
    if (!items.length) return
    const key = pendingOnly ? 'bulk-pending' : 'bulk-all'
    setBusyKey(key)
    try {
      const baseLabel =
        eventFilter !== 'all'
          ? eventFilter
          : dayFilter !== 'all'
            ? dayFilter
            : 'All_Winners'
      const filename = await downloadBulkCertificates(
        items.map(({ winnerName, position, eventName }) => ({
          winnerName,
          position,
          eventName,
        })),
        pendingOnly ? `${baseLabel}_Pending` : baseLabel,
      )
      await markMembersCheckedAfterDownload(items)
      onNotify?.(`Downloaded ${items.length} certificates & marked as checked (${filename}).`)
    } catch (err) {
      onNotify?.(err?.message || 'Unable to generate bulk certificate PDF.', 'error')
    } finally {
      setBusyKey(null)
    }
  }

  return (
    <section
      id="certificate-center"
      aria-label="Event Wise Winner Certificate Download Center"
      className="relative z-20 scroll-mt-24 py-8 sm:py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Certificate Desk Top Banner */}
        <div className="overflow-hidden rounded-2xl border border-[#c8963e]/70 bg-gradient-to-r from-[#2c1810] via-[#4a160d] to-[#2c1810] px-4 py-4 sm:px-6 sm:py-5 text-[#f6efe2] shadow-[0_16px_38px_-16px_rgba(44,24,16,0.65)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#c8963e]/22 border border-[#e7c673]/50 text-[#f5d278]">
                <Award className="h-5.5 w-5.5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#f5d278]">
                    Certificate Desk Active
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
                      rosterSyncMode === 'realtime'
                        ? 'bg-[#059669]/22 border-[#34d399]/40 text-[#a7f3d0]'
                        : 'bg-[#f59e0b]/20 border-[#fcd34d]/40 text-[#fde68a]'
                    }`}
                  >
                    {rosterSyncMode === 'realtime' ? (
                      <>
                        <Database className="h-3 w-3" />
                        <span>DB Roster Synced</span>
                      </>
                    ) : (
                      <>
                        <HardDrive className="h-3 w-3" />
                        <span>Local Roster Mode</span>
                      </>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#34d399]/40 bg-[#059669]/18 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#a7f3d0] tabular-nums">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>
                      {globalTotals.checked} / {globalTotals.total} Verified &amp; Done
                    </span>
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#e5d5ba]/85 truncate">
                  Signed in as <strong className="text-[#fbf5e8]">{userEmail}</strong> •{' '}
                  <strong className="text-[#f5d278] tabular-nums">{globalTotals.pending}</strong>{' '}
                  pending certificate{globalTotals.pending === 1 ? '' : 's'} remaining
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {filteredDownloads.pending.length > 0 && (
                <button
                  type="button"
                  disabled={busyKey === 'bulk-pending'}
                  onClick={() => handleDownloadFilteredBulk(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#10b981] px-4 py-2 text-xs font-bold text-[#052e16] shadow-xs hover:bg-[#34d399] disabled:opacity-55 transition-colors cursor-pointer"
                >
                  {busyKey === 'bulk-pending' ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Printer className="h-3.5 w-3.5" />
                  )}
                  <span>Download Pending ({filteredDownloads.pending.length})</span>
                </button>
              )}

              <button
                type="button"
                disabled={!filteredDownloads.all.length || busyKey === 'bulk-all'}
                onClick={() => handleDownloadFilteredBulk(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-4 py-2 text-xs font-bold text-[#241109] shadow-xs hover:bg-[#dfae56] disabled:opacity-55 transition-colors cursor-pointer"
              >
                {busyKey === 'bulk-all' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                <span>Download All ({filteredDownloads.all.length})</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#fca5a5]/35 bg-[#dc2626]/20 px-3.5 py-2 text-xs font-semibold text-[#fecaca] hover:bg-[#dc2626]/35 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Section Title */}
        <div className="mt-8 flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.24em] text-[#8e671c]">
            <FileText className="h-3.5 w-3.5 text-[#c8963e]" />
            VARNORA 2026 • Certificate of Achievement
          </span>
          <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-[#2c1810]">
            Event Wise Winner Certificates
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#663e24]">
            Tick the checkmark beside any verified or downloaded name so teachers avoid duplicate
            downloads. Check or uncheck anytime — all names and ticks sync directly to the separate
            certificate database without altering the scoreboard.
          </p>
          <KasavuDivider className="mt-4 w-full max-w-md" />
        </div>

        {/* Filter Controls */}
        <div className="mt-6 rounded-2xl kasavu-card p-4 sm:p-5 space-y-3.5">
          {/* Quick Verification Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCheckFilter('all')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  checkFilter === 'all'
                    ? 'bg-[#2c1810] text-[#f5d278] border-[#c8963e]'
                    : 'bg-[#fbf7ef] text-[#5b2d18] border-[#c8963e]/35 hover:border-[#c8963e]'
                }`}
              >
                <span>All Names ({globalTotals.total})</span>
              </button>

              <button
                type="button"
                onClick={() => setCheckFilter(checkFilter === 'pending' ? 'all' : 'pending')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  checkFilter === 'pending'
                    ? 'bg-[#b45309] text-white border-[#b45309]'
                    : 'bg-[#f59e0b]/12 text-[#92400e] border-[#f59e0b]/35 hover:bg-[#f59e0b]/20'
                }`}
              >
                <Circle className="h-3.5 w-3.5" />
                <span>Pending / Unchecked ({globalTotals.pending})</span>
              </button>

              <button
                type="button"
                onClick={() => setCheckFilter(checkFilter === 'checked' ? 'all' : 'checked')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  checkFilter === 'checked'
                    ? 'bg-[#059669] text-white border-[#059669]'
                    : 'bg-[#059669]/12 text-[#065f46] border-[#059669]/35 hover:bg-[#059669]/20'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Verified / Checked ({globalTotals.checked})</span>
              </button>
            </div>

            <span className="text-[11px] font-medium text-[#7c530e]">
              Downloading automatically ticks the name — click the tick anytime to toggle
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative sm:col-span-2 lg:col-span-2">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8e671c]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search winner name, event, chest no..."
                aria-label="Search certificates"
                className="w-full rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] py-2.5 pl-10 pr-4 text-xs sm:text-sm text-[#2c1810] placeholder:text-[#8d6b4c] focus:border-[#9e701e] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
              />
            </div>

            <select
              aria-label="Filter certificates by event"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] px-3 py-2.5 text-xs sm:text-sm font-medium text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
            >
              <option value="all">All Published Events ({availableEvents.length})</option>
              {availableEvents.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter certificates by department"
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

            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Filter certificates by day"
                value={dayFilter}
                onChange={(e) => setDayFilter(e.target.value)}
                className="rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] px-2.5 py-2.5 text-xs font-medium text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
              >
                <option value="all">All Days</option>
                <option value="Day 1">Day 1</option>
                <option value="Day 2">Day 2</option>
                <option value="Offstage">Offstage</option>
              </select>

              <select
                aria-label="Filter certificates by position"
                value={positionFilter}
                onChange={(e) => setPositionFilter(e.target.value)}
                className="rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] px-2.5 py-2.5 text-xs font-medium text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
              >
                <option value="all">All Ranks</option>
                <option value="1st">1st Place</option>
                <option value="2nd">2nd Place</option>
                <option value="3rd">3rd Place</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-[#c8963e]/20 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b4227]">
            <span>
              Showing{' '}
              <strong className="text-[#2c1810] tabular-nums">
                {filteredDownloads.all.length}
              </strong>{' '}
              winner certificate{filteredDownloads.all.length === 1 ? '' : 's'} (
              <strong className="text-[#065f46] tabular-nums">
                {filteredDownloads.all.length - filteredDownloads.pending.length} checked
              </strong>
              ,{' '}
              <strong className="text-[#92400e] tabular-nums">
                {filteredDownloads.pending.length} pending
              </strong>
              ) across{' '}
              <strong className="text-[#2c1810] tabular-nums">{eventGroups.length}</strong> event
              {eventGroups.length === 1 ? '' : 's'}
            </span>
            <span className="text-[11px] font-medium text-[#7c530e]">
              {rosterSyncMode === 'realtime'
                ? 'Synced to separate certificate_rosters DB — never changes main scoreboard'
                : 'Certificate-only edits never affect the public scoreboard'}
            </span>
          </div>

          {rosterSyncError && (
            <div className="flex items-start gap-2 rounded-xl border border-[#c8963e]/45 bg-[#fef9ec] px-3.5 py-2.5 text-xs font-medium text-[#7c530e]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#b78628]" />
              <span>{rosterSyncError}</span>
            </div>
          )}
        </div>

        {/* Event-Wise Certificate Cards */}
        {eventGroups.length > 0 ? (
          <div className="mt-7 space-y-6">
            {eventGroups.map((group) => {
              const eventAllBusy = busyKey === `event-${group.key}`
              const eventPendingBusy = busyKey === `event-pending-${group.key}`
              const allEventChecked = group.totalVisible > 0 && group.pendingVisible === 0

              return (
                <article key={group.key} className="overflow-hidden rounded-2xl kasavu-card">
                  {/* Event Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#c8963e]/30 bg-gradient-to-r from-[#2c1810] via-[#40180e] to-[#2c1810] px-4 py-3.5 sm:px-6 text-[#fbf5e8]">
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
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border tabular-nums ${
                            allEventChecked
                              ? 'bg-[#059669]/25 border-[#34d399]/45 text-[#a7f3d0]'
                              : 'bg-[#f6efe2]/10 border-[#e7c673]/35 text-[#f5d278]'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          <span>
                            {group.checkedVisible}/{group.totalVisible} Checked
                          </span>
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

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {group.pendingVisible > 0 && group.checkedVisible > 0 && (
                        <button
                          type="button"
                          disabled={eventPendingBusy}
                          onClick={() => handleDownloadEventPack(group, true)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#10b981] px-3.5 py-2 text-xs font-bold text-[#052e16] shadow-xs hover:bg-[#34d399] disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          {eventPendingBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}
                          <span>Pending ({group.pendingVisible})</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={eventAllBusy}
                        onClick={() => handleDownloadEventPack(group, false)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#c8963e] px-4 py-2 text-xs font-bold text-[#241109] shadow-xs hover:bg-[#e0b25c] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {eventAllBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Download className="h-3.5 w-3.5" />
                        )}
                        <span>Download Event PDF ({group.totalVisible})</span>
                      </button>
                    </div>
                  </div>

                  {/* Rank Blocks (1st / 2nd / 3rd) inside Event */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {group.ranks.map((rank) => {
                      const deptInfo = DEPARTMENT_MAP[rank.department]
                      const posBadge = POSITION_BADGE[rank.position] || POSITION_BADGE['3rd']
                      const rankBusy = busyKey === `rank-${rank.id}`
                      const rankPendingBusy = busyKey === `rank-pending-${rank.id}`
                      const allRankChecked =
                        rank.entries.length > 0 && rank.checkedCount === rank.entries.length
                      const visiblePendingCount = rank.visibleMembers.filter((m) => !m.checked).length

                      return (
                        <div
                          key={rank.id}
                          className={`rounded-2xl border overflow-hidden transition-colors ${
                            allRankChecked
                              ? 'border-[#059669]/45 bg-[#f4fbf7]/90'
                              : 'border-[#c8963e]/35 bg-[#fbf7ef]/90'
                          }`}
                        >
                          {/* Rank Summary Subheader */}
                          <div
                            className={`flex flex-wrap items-center justify-between gap-2.5 border-b px-3.5 py-2.5 sm:px-4 ${
                              allRankChecked
                                ? 'border-[#059669]/25 bg-[#e6f7ee]/70'
                                : 'border-[#c8963e]/22 bg-[#f3e9d6]/75'
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex h-7 w-10 shrink-0 items-center justify-center rounded-lg border font-display text-xs font-bold shadow-xs ${posBadge}`}
                              >
                                {rank.position}
                              </span>

                              <span
                                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                                style={{
                                  backgroundColor: `${deptInfo?.accent || '#c8963e'}18`,
                                  color: deptInfo?.accent || '#5b2d18',
                                }}
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: deptInfo?.accent || '#c8963e' }}
                                />
                                {rank.department}
                              </span>

                              <span className="inline-flex items-center gap-1 rounded-full border border-[#c8963e]/30 bg-[#fbf7ef] px-2.5 py-0.5 text-[11px] font-semibold text-[#5e381d]">
                                <Hash className="h-3 w-3 text-[#9e701e]" />
                                Chest: {rank.chestNumbers}
                              </span>

                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7b522c] tabular-nums">
                                <Users className="h-3 w-3 text-[#9e701e]" />
                                {rank.checkedCount}/{rank.entries.length} Checked
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {savingResultId === String(rank.id) && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f5c55]">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  Saving…
                                </span>
                              )}

                              {/* Rank-wide Check All / Uncheck All button */}
                              <button
                                type="button"
                                onClick={() => handleToggleRankAllChecks(rank, !allRankChecked)}
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                  allRankChecked
                                    ? 'border-[#059669]/45 bg-[#059669]/12 text-[#065f46] hover:bg-[#059669]/22'
                                    : 'border-[#c8963e]/45 bg-[#fbf7ef] text-[#5b2d18] hover:bg-[#efe4ce]'
                                }`}
                              >
                                <Check className="h-3 w-3" />
                                <span>{allRankChecked ? 'Uncheck All' : 'Check All'}</span>
                              </button>

                              {rank.hasCustomRoster && (
                                <button
                                  type="button"
                                  onClick={() => handleResetRoster(rank.id)}
                                  title="Restore original published name(s)"
                                  className="inline-flex items-center gap-1 rounded-full border border-[#c8963e]/40 bg-[#fbf7ef] px-2.5 py-1 text-[11px] font-semibold text-[#7c530e] hover:bg-[#efe4ce] transition-colors cursor-pointer"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  <span>Reset</span>
                                </button>
                              )}

                              {visiblePendingCount > 0 &&
                                visiblePendingCount < rank.visibleMembers.length && (
                                  <button
                                    type="button"
                                    disabled={rankPendingBusy}
                                    onClick={() => handleDownloadRankPack(rank, true)}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#047857] disabled:opacity-60 transition-colors cursor-pointer"
                                  >
                                    {rankPendingBusy ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <Download className="h-3 w-3" />
                                    )}
                                    <span>Pending ({visiblePendingCount})</span>
                                  </button>
                                )}

                              {rank.visibleMembers.length > 1 && (
                                <button
                                  type="button"
                                  disabled={rankBusy}
                                  onClick={() => handleDownloadRankPack(rank, false)}
                                  className="inline-flex items-center gap-1 rounded-full border border-[#c8963e]/55 bg-[#2c1810] px-3 py-1 text-[11px] font-semibold text-[#f5d278] hover:bg-[#4e140c] disabled:opacity-60 transition-colors cursor-pointer"
                                >
                                  {rankBusy ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Download className="h-3 w-3" />
                                  )}
                                  <span>
                                    Download {rank.position} Pack ({rank.visibleMembers.length})
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Individual Certificate Recipient Rows */}
                          <ul className="divide-y divide-[#c8963e]/18">
                            {rank.visibleMembers.map((member) => {
                              const idx = member.originalIndex
                              const rowKey = `${rank.id}__${idx}`
                              const isEditing =
                                editingTarget?.resultId === rank.id &&
                                editingTarget?.index === idx
                              const isDownloading = busyKey === rowKey
                              const isPreviewing = busyKey === `preview-${rowKey}`
                              const certEntry = {
                                winnerName: member.name,
                                position: rank.position,
                                eventName: rank.eventName,
                              }

                              return (
                                <li
                                  key={rowKey}
                                  className={`px-3.5 py-2.5 sm:px-4 transition-colors ${
                                    member.checked
                                      ? 'bg-[#ecfdf5]/75 hover:bg-[#d1fae5]/50'
                                      : 'hover:bg-[#f6efe2]/70'
                                  }`}
                                >
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                    {/* Left: Teacher Checkmark Toggle + Index + Editable Name */}
                                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                      <button
                                        type="button"
                                        role="checkbox"
                                        aria-checked={member.checked}
                                        aria-label={
                                          member.checked
                                            ? `Uncheck ${member.name}`
                                            : `Mark ${member.name} as verified and downloaded`
                                        }
                                        title={
                                          member.checked
                                            ? 'Checked (verified / downloaded) — click to uncheck'
                                            : 'Click to mark name verified / downloaded'
                                        }
                                        onClick={() => handleToggleCheck(rank, idx)}
                                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] ${
                                          member.checked
                                            ? 'border-[#059669] bg-[#059669] text-white shadow-xs'
                                            : 'border-[#c8963e]/70 bg-white text-transparent hover:border-[#059669]'
                                        }`}
                                      >
                                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                                      </button>

                                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#efe4ce] font-mono text-[11px] font-bold text-[#6e4626]">
                                        {idx + 1}
                                      </span>

                                      {isEditing ? (
                                        <div className="flex items-center gap-1.5 flex-1 max-w-md">
                                          <input
                                            type="text"
                                            value={draftName}
                                            onChange={(e) => setDraftName(e.target.value)}
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') saveEditMember(rank)
                                              if (e.key === 'Escape') setEditingTarget(null)
                                            }}
                                            aria-label="Edit printed certificate name"
                                            className="w-full rounded-lg border border-[#c8963e] bg-white px-2.5 py-1 text-sm font-semibold text-[#2c1810] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/35"
                                            autoFocus
                                          />
                                          <button
                                            type="button"
                                            onClick={() => saveEditMember(rank)}
                                            aria-label="Save certificate name"
                                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#059669] text-white cursor-pointer"
                                          >
                                            <Check className="h-3.5 w-3.5" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setEditingTarget(null)}
                                            aria-label="Cancel edit"
                                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#efe4ce] text-[#4e140c] cursor-pointer"
                                          >
                                            <X className="h-3.5 w-3.5" />
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                          <span
                                            className={`text-sm sm:text-[15px] font-bold truncate ${
                                              member.checked ? 'text-[#065f46]' : 'text-[#2c1810]'
                                            }`}
                                          >
                                            {member.name}
                                          </span>

                                          {member.checked && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#059669]/15 border border-[#059669]/35 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#065f46]">
                                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                                              Verified
                                            </span>
                                          )}

                                          <button
                                            type="button"
                                            onClick={() =>
                                              startEditMember(rank.id, idx, member.name)
                                            }
                                            title="Edit name for certificate only"
                                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#8e671c] hover:bg-[#c8963e]/18 hover:text-[#4e140c] transition-colors cursor-pointer"
                                          >
                                            <Pencil className="h-3 w-3" />
                                          </button>

                                          {rank.entries.length > 1 && (
                                            <button
                                              type="button"
                                              onClick={() => handleRemoveMember(rank, idx)}
                                              title="Remove from certificate list"
                                              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#b91c1c]/75 hover:bg-[#dc2626]/12 hover:text-[#b91c1c] transition-colors cursor-pointer"
                                            >
                                              <Trash2 className="h-3 w-3" />
                                            </button>
                                          )}
                                        </div>
                                      )}
                                    </div>

                                    {/* Row Certificate Actions */}
                                    <div className="flex items-center justify-end gap-2 shrink-0">
                                      <button
                                        type="button"
                                        disabled={isPreviewing || isDownloading}
                                        onClick={() =>
                                          handlePreviewSingle(rowKey, certEntry, rank, idx)
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#c8963e]/50 bg-[#fbf7ef] px-3 py-1 text-xs font-semibold text-[#4e140c] hover:bg-[#efe4ce] disabled:opacity-60 transition-colors cursor-pointer"
                                      >
                                        {isPreviewing ? (
                                          <Loader2 className="h-3 w-3 animate-spin" />
                                        ) : (
                                          <Eye className="h-3 w-3 text-[#9e701e]" />
                                        )}
                                        <span>Preview</span>
                                      </button>

                                      <button
                                        type="button"
                                        disabled={isDownloading || isPreviewing}
                                        onClick={() =>
                                          handleDownloadSingle(rowKey, certEntry, rank, idx)
                                        }
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-60 ${
                                          member.checked
                                            ? 'bg-[#065f46] text-[#ecfdf5] border-[#059669] hover:bg-[#047857]'
                                            : 'bg-[#4e140c] text-[#fbf5e8] border-[#c8963e]/65 hover:bg-[#641a10]'
                                        }`}
                                      >
                                        {isDownloading ? (
                                          <Loader2 className="h-3 w-3 animate-spin" />
                                        ) : (
                                          <Download className="h-3 w-3 text-[#e7c673]" />
                                        )}
                                        <span>{member.checked ? 'Re-Download' : 'Download PDF'}</span>
                                      </button>
                                    </div>
                                  </div>
                                </li>
                              )
                            })}
                          </ul>

                          {/* Add Individual Participant One-by-One (for BOTH Group & Individual items) */}
                          <form
                            onSubmit={(e) => {
                              e.preventDefault()
                              handleAddMembers(rank)
                            }}
                            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border-t border-dashed border-[#c8963e]/35 bg-[#f6efe2]/60 px-3.5 py-2.5 sm:px-4"
                          >
                            <div className="relative flex-1 min-w-0">
                              <UserPlus
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8e671c]"
                                aria-hidden="true"
                              />
                              <input
                                ref={(el) => {
                                  addInputRefs.current[rank.id] = el
                                }}
                                type="text"
                                value={addInputs[rank.id] || ''}
                                onChange={(e) =>
                                  setAddInputs((prev) => ({
                                    ...prev,
                                    [rank.id]: e.target.value,
                                  }))
                                }
                                placeholder="Add member name for certificate (Enter to add one by one, or comma-separated)..."
                                aria-label={`Add certificate recipient name for ${rank.eventName} ${rank.position}`}
                                className="w-full rounded-xl border border-[#c8963e]/40 bg-[#fbf7ef] py-1.5 pl-8.5 pr-3 text-xs text-[#2c1810] placeholder:text-[#8c6748] focus:border-[#9e701e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c8963e]/25"
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={!(addInputs[rank.id] || '').trim()}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#c8963e]/60 bg-[#2c1810] px-3.5 py-1.5 text-xs font-semibold text-[#f5d278] hover:bg-[#4e140c] disabled:opacity-45 transition-colors cursor-pointer shrink-0"
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              <span>Add Name</span>
                            </button>
                          </form>
                        </div>
                      )
                    })}
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl kasavu-card px-6 py-12 text-center">
            <Award className="mx-auto h-8 w-8 text-[#c8963e]" />
            <h3 className="mt-3 text-lg font-bold text-[#2c1810]">
              No Winner Certificates Match
            </h3>
            <p className="mt-1 text-sm text-[#6d452a]">
              {results.length === 0
                ? 'Certificates will appear automatically as soon as Admin publishes event results.'
                : checkFilter === 'pending'
                  ? 'Every certificate matching your current filters has already been checked and verified!'
                  : 'Reset filters to see all available event-wise winner certificates.'}
            </p>
            {results.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setDayFilter('all')
                  setEventFilter('all')
                  setDeptFilter('all')
                  setPositionFilter('all')
                  setCheckFilter('all')
                  setQuery('')
                }}
                className="mt-4 rounded-full bg-[#4e140c] px-5 py-2 text-xs font-semibold text-[#fbf5e8] hover:bg-[#641a10] cursor-pointer"
              >
                Reset Certificate Filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Certificate Live PDF Preview Modal — portaled to document.body above sticky z-40 navbar */}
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
                        Live Certificate Preview
                      </p>
                      <h3 className="text-sm sm:text-base font-bold truncate">
                        {previewState.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadSingle(
                            previewState.key,
                            previewState.entry,
                            previewState.rank,
                            previewState.memberIndex,
                          )
                        }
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
