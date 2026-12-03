import React, { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Award, RotateCcw, AlertCircle, Save } from 'lucide-react'
import {
  COMPETITIVE_EVENTS,
  DEPARTMENT_NAMES,
  EVENT_MAP,
  POSITIONS,
  calculateDefaultPoints,
} from '../data/festivalData'

function buildInitialForm(initialResult, preselectedEventId) {
  if (initialResult) {
    return {
      eventId: initialResult.eventId || COMPETITIVE_EVENTS[0].id,
      eventName: initialResult.eventName || COMPETITIVE_EVENTS[0].name,
      category: initialResult.category || 'individual',
      position: initialResult.position || '1st',
      department: initialResult.department || DEPARTMENT_NAMES[0],
      participants: initialResult.participants || '',
      chestNumbers: initialResult.chestNumbers || '',
      score: String(initialResult.score ?? calculateDefaultPoints(initialResult.category, initialResult.position)),
      stage: initialResult.stage || '',
      venue: initialResult.venue || '',
      day: initialResult.day || 'Day 1',
      date: initialResult.date || '03 December 2026',
      time: initialResult.time || '',
    }
  }

  const ev = EVENT_MAP[preselectedEventId] || COMPETITIVE_EVENTS[0]
  return {
    eventId: ev.id,
    eventName: ev.name,
    category: ev.category,
    position: '1st',
    department: DEPARTMENT_NAMES[0],
    participants: '',
    chestNumbers: '',
    score: String(calculateDefaultPoints(ev.category, '1st')),
    stage: ev.stage,
    venue: ev.venue,
    day: ev.day,
    date: ev.date,
    time: ev.time,
  }
}

export default function ResultFormModal({
  open,
  initialResult = null,
  preselectedEventId = null,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => buildInitialForm(initialResult, preselectedEventId))
  const [scoreManuallyEdited, setScoreManuallyEdited] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const day1Events = useMemo(
    () => COMPETITIVE_EVENTS.filter((e) => e.day === 'Day 1'),
    [],
  )
  const day2Events = useMemo(
    () => COMPETITIVE_EVENTS.filter((e) => e.day === 'Day 2'),
    [],
  )
  const offstageEvents = useMemo(
    () => COMPETITIVE_EVENTS.filter((e) => e.day === 'Offstage'),
    [],
  )

  useEffect(() => {
    if (!open) return
    const next = buildInitialForm(initialResult, preselectedEventId)
    setForm(next)
    const expectedAuto = calculateDefaultPoints(next.category, next.position)
    setScoreManuallyEdited(Boolean(initialResult && Number(next.score) !== expectedAuto))
    setError('')
    setSubmitting(false)

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, initialResult, preselectedEventId, onClose])

  const autoPoints = calculateDefaultPoints(form.category, form.position)

  const handleEventChange = (newEventId) => {
    const ev = EVENT_MAP[newEventId]
    if (!ev) return
    const computed = calculateDefaultPoints(ev.category, form.position)
    setForm((prev) => ({
      ...prev,
      eventId: ev.id,
      eventName: ev.name,
      category: ev.category,
      day: ev.day,
      date: ev.date,
      time: ev.time,
      stage: ev.stage,
      venue: ev.venue,
      score: scoreManuallyEdited ? prev.score : String(computed),
    }))
  }

  const handlePositionChange = (pos) => {
    const computed = calculateDefaultPoints(form.category, pos)
    setForm((prev) => ({
      ...prev,
      position: pos,
      score: scoreManuallyEdited ? prev.score : String(computed),
    }))
  }

  const handleCategoryChange = (cat) => {
    const computed = calculateDefaultPoints(cat, form.position)
    setForm((prev) => ({
      ...prev,
      category: cat,
      score: scoreManuallyEdited ? prev.score : String(computed),
    }))
  }

  const handleResetScore = () => {
    setScoreManuallyEdited(false)
    setForm((prev) => ({ ...prev, score: String(autoPoints) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.participants.trim()) {
      setError('Please enter Participant / Team Members.')
      return
    }
    if (!form.chestNumbers.trim()) {
      setError('Please enter Chest Number(s).')
      return
    }
    const numericScore = Number(form.score)
    if (Number.isNaN(numericScore) || numericScore < 0) {
      setError('Score / Points must be a valid non-negative number.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await onSave({
        eventId: form.eventId,
        eventName: form.eventName,
        category: form.category,
        position: form.position,
        department: form.department,
        participants: form.participants.trim(),
        chestNumbers: form.chestNumbers.trim(),
        score: numericScore,
        stage: form.stage.trim(),
        venue: form.venue.trim(),
        day: form.day,
        date: form.date.trim(),
        time: form.time.trim(),
      })
      onClose?.()
    } catch (err) {
      setError(err?.message || 'Unable to save result. Please try again.')
      setSubmitting(false)
    }
  }

  const isEditing = Boolean(initialResult)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1a0f0a]/72 p-0 sm:p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="result-form-title"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[#c8963e]/60 bg-[#fbf7ef] shadow-2xl"
          >
            <div className="kasavu-border-strip w-full" aria-hidden="true" />

            <div className="p-5 sm:p-7">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#4e140c] text-[#e7c673] border border-[#c8963e]/60">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8e671c]">
                      VARNORA 2026 • Official Jury Desk
                    </p>
                    <h2 id="result-form-title" className="text-xl font-bold text-[#2c1810]">
                      {isEditing ? 'Edit Published Result' : 'Publish New Event Result'}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close result form"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#c8963e]/35 bg-[#f6efe2] text-[#4e140c] hover:bg-[#4e140c] hover:text-[#f6efe2] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {/* Event Selector */}
                <div>
                  <label
                    htmlFor="result-event"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5b2d18]"
                  >
                    Event (Auto-fills Schedule, Stage, Venue &amp; Category)
                  </label>
                  <select
                    id="result-event"
                    value={form.eventId}
                    onChange={(e) => handleEventChange(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#c8963e]/45 bg-[#f6efe2]/85 px-3.5 py-2.5 text-sm font-medium text-[#2c1810] focus:border-[#9e701e] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
                  >
                    <optgroup label="Day 1 — 03 December 2026">
                      {day1Events.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.name} • {ev.stageShort} ({ev.category === 'group' ? 'Group' : 'Individual'})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Day 2 — 04 December 2026">
                      {day2Events.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.name} • {ev.stageShort} ({ev.category === 'group' ? 'Group' : 'Individual'})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Offstage — 30 Nov &amp; 01 Dec 2026">
                      {offstageEvents.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.name} • {ev.date} • {ev.venue} ({ev.category === 'group' ? 'Group' : 'Individual'})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* Position / Rank + Category + Score */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Position selector */}
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#5b2d18]">
                      Position / Rank
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {POSITIONS.map((pos) => {
                        const active = form.position === pos
                        return (
                          <button
                            key={pos}
                            type="button"
                            onClick={() => handlePositionChange(pos)}
                            className={`rounded-xl py-2.5 text-xs font-bold border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#4e140c] text-[#f5d278] border-[#c8963e] shadow-xs'
                                : 'bg-[#f6efe2]/80 text-[#5b2d18] border-[#c8963e]/35 hover:border-[#c8963e]'
                            }`}
                          >
                            {pos}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Category (auto-populated, adjustable if needed) */}
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#5b2d18]">
                      Category
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      {[
                        { id: 'individual', label: 'Individual' },
                        { id: 'group', label: 'Group' },
                      ].map((cat) => {
                        const active = form.category === cat.id
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleCategoryChange(cat.id)}
                            className={`rounded-xl py-2.5 text-xs font-bold border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#2c1810] text-[#f5d278] border-[#c8963e]'
                                : 'bg-[#f6efe2]/80 text-[#5b2d18] border-[#c8963e]/35 hover:border-[#c8963e]'
                            }`}
                          >
                            {cat.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Score / Points */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="result-score"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5b2d18]"
                      >
                        Score / Points
                      </label>
                      {scoreManuallyEdited && (
                        <button
                          type="button"
                          onClick={handleResetScore}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8e671c] hover:text-[#4e140c] cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Auto ({autoPoints})
                        </button>
                      )}
                    </div>
                    <input
                      id="result-score"
                      type="number"
                      min="0"
                      step="1"
                      value={form.score}
                      onChange={(e) => {
                        setScoreManuallyEdited(true)
                        setForm((prev) => ({ ...prev, score: e.target.value }))
                      }}
                      className="mt-1.5 w-full rounded-xl border border-[#c8963e]/45 bg-[#f6efe2]/85 px-3.5 py-2 text-sm font-bold text-[#2c1810] tabular-nums focus:border-[#9e701e] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
                      required
                    />
                    <p className="mt-1 text-[10px] text-[#7c5332]">
                      Auto: {form.category === 'group' ? 'Group 10 / 6 / 2' : 'Individual 5 / 3 / 1'}
                    </p>
                  </div>
                </div>

                {/* Department */}
                <div>
                  <label
                    htmlFor="result-department"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5b2d18]"
                  >
                    Academic Department
                  </label>
                  <select
                    id="result-department"
                    value={form.department}
                    onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-[#c8963e]/45 bg-[#f6efe2]/85 px-3.5 py-2.5 text-sm font-medium text-[#2c1810] focus:border-[#9e701e] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
                  >
                    {DEPARTMENT_NAMES.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Participant / Team Members & Chest Number(s) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="result-participants"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5b2d18]"
                    >
                      Participant / Team Members
                    </label>
                    <input
                      id="result-participants"
                      type="text"
                      value={form.participants}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, participants: e.target.value }))
                      }
                      placeholder={
                        form.category === 'group'
                          ? 'e.g., Arya, Devika, Meera & Team'
                          : 'e.g., Ananya Krishnan'
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#c8963e]/45 bg-[#f6efe2]/85 px-3.5 py-2.5 text-sm text-[#2c1810] placeholder:text-[#8f6d4f] focus:border-[#9e701e] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="result-chest"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5b2d18]"
                    >
                      Chest Number(s)
                    </label>
                    <input
                      id="result-chest"
                      type="text"
                      value={form.chestNumbers}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, chestNumbers: e.target.value }))
                      }
                      placeholder={
                        form.category === 'group' ? 'e.g., CS-101 to CS-108' : 'e.g., CS-104'
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#c8963e]/45 bg-[#f6efe2]/85 px-3.5 py-2.5 text-sm text-[#2c1810] placeholder:text-[#8f6d4f] focus:border-[#9e701e] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#c8963e]/30"
                      required
                    />
                  </div>
                </div>

                {/* Stage, Venue / Place, Date & Time */}
                <div className="rounded-2xl border border-[#c8963e]/30 bg-[#f6efe2]/65 p-4 space-y-3">
                  <p className="font-display text-[11px] font-bold uppercase tracking-[0.18em] text-[#7c4d21]">
                    Schedule &amp; Venue Details (Auto-Populated &amp; Editable)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="result-stage"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-[#6a3f22]"
                      >
                        Stage
                      </label>
                      <input
                        id="result-stage"
                        type="text"
                        value={form.stage}
                        onChange={(e) => setForm((prev) => ({ ...prev, stage: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-[#c8963e]/35 bg-[#fbf7ef] px-3 py-2 text-xs sm:text-sm text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="result-venue"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-[#6a3f22]"
                      >
                        Venue / Place of Event
                      </label>
                      <input
                        id="result-venue"
                        type="text"
                        value={form.venue}
                        onChange={(e) => setForm((prev) => ({ ...prev, venue: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-[#c8963e]/35 bg-[#fbf7ef] px-3 py-2 text-xs sm:text-sm text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="result-date"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-[#6a3f22]"
                      >
                        Date
                      </label>
                      <input
                        id="result-date"
                        type="text"
                        value={form.date}
                        onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-[#c8963e]/35 bg-[#fbf7ef] px-3 py-2 text-xs sm:text-sm text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="result-time"
                        className="block text-[11px] font-semibold uppercase tracking-wider text-[#6a3f22]"
                      >
                        Time
                      </label>
                      <input
                        id="result-time"
                        type="text"
                        value={form.time}
                        onChange={(e) => setForm((prev) => ({ ...prev, time: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-[#c8963e]/35 bg-[#fbf7ef] px-3 py-2 text-xs sm:text-sm text-[#2c1810] focus:border-[#9e701e] focus:outline-none"
                        required
                      />
                    </div>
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

                {/* Form Actions */}
                <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 border-t border-[#c8963e]/25">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-[#c8963e]/45 bg-[#f6efe2] px-5 py-2.5 text-xs font-semibold text-[#4e140c] hover:bg-[#ebe0ca] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4e140c] px-6 py-2.5 text-xs font-semibold tracking-wide text-[#fbf5e8] border border-[#c8963e]/70 shadow-sm hover:bg-[#61190f] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Save className="h-4 w-4 text-[#e7c673]" />
                    <span>
                      {submitting
                        ? 'Saving...'
                        : isEditing
                          ? 'Save Changes'
                          : 'Publish Result'}
                    </span>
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
