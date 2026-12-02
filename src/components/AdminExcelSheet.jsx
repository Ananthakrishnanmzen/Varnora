import React, { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileSpreadsheet,
  Download,
  PlusCircle,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react'
import {
  buildExcelWorkbookData,
  DEPARTMENT_SHEET_HEADERS,
  EVENT_RESULTS_SHEET_HEADERS,
} from '../lib/excelExport'
import { DEPARTMENT_MAP } from '../data/festivalData'

export default function AdminExcelSheet({
  isAdmin = false,
  results = [],
  expanded = true,
  onToggleExpanded,
  onDownloadExcel,
  onAddResult,
  onEditResult,
  onDeleteResult,
}) {
  const [activeSheet, setActiveSheet] = useState('Department_Scores') // 'Department_Scores' | 'Event_Results'
  const [sheetSearch, setSheetSearch] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const { departmentRows, eventRows } = useMemo(
    () => buildExcelWorkbookData(results),
    [results],
  )

  const filteredEventRows = useMemo(() => {
    const q = sheetSearch.trim().toLowerCase()
    if (!q) return eventRows
    return eventRows.filter((row) =>
      EVENT_RESULTS_SHEET_HEADERS.some((h) =>
        String(row[h] ?? '')
          .toLowerCase()
          .includes(q),
      ),
    )
  }, [eventRows, sheetSearch])

  const totals = useMemo(() => {
    return departmentRows.reduce(
      (acc, r) => ({
        score: acc.score + (Number(r['Total Score']) || 0),
        first: acc.first + (Number(r['1st']) || 0),
        second: acc.second + (Number(r['2nd']) || 0),
        third: acc.third + (Number(r['3rd']) || 0),
      }),
      { score: 0, first: 0, second: 0, third: 0 },
    )
  }, [departmentRows])

  if (!isAdmin) return null

  return (
    <section
      id="admin-excel-sheet"
      aria-label="Admin Live Excel Workbook Preview and Download"
      className="relative z-20 scroll-mt-24 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mb-8"
    >
      <div className="overflow-hidden rounded-2xl border border-[#c8963e]/60 bg-[#fbf7ef] shadow-[0_16px_38px_-16px_rgba(44,24,16,0.28)]">
        {/* Workbook Title Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#c8963e]/35 bg-gradient-to-r from-[#1f4d36] via-[#193d2b] to-[#2c1810] px-4 py-3.5 sm:px-6 text-[#f6efe2]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10b981]/20 border border-[#6ee7b7]/45 text-[#a7f3d0]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-sm sm:text-base font-bold tracking-wide text-[#fbf5e8] truncate">
                  VARNORA_2026_Santhigiri_Results.xlsx
                </h2>
                <span className="rounded-full bg-[#10b981]/22 border border-[#6ee7b7]/35 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#a7f3d0]">
                  Live Excel Sheet
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#d8e8dd]/85">
                2 Sheets ({departmentRows.length} Departments • {eventRows.length} Published Rows)
                — updates live as you add, edit, or delete results
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onAddResult?.(null)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3.5 py-2 text-xs font-bold text-[#241109] hover:bg-[#dfae56] transition-colors cursor-pointer"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Add Row</span>
            </button>

            <button
              type="button"
              onClick={onDownloadExcel}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#10b981] px-4 py-2 text-xs font-bold text-[#052e16] shadow-xs hover:bg-[#34d399] transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .xlsx</span>
            </button>

            <button
              type="button"
              onClick={onToggleExpanded}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 rounded-full border border-[#e7c673]/35 bg-[#f6efe2]/10 px-3 py-2 text-xs font-semibold text-[#f3dfb0] hover:bg-[#f6efe2]/20 transition-colors cursor-pointer"
            >
              <span>{expanded ? 'Hide Sheet' : 'Open Sheet'}</span>
              {expanded ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              {/* Excel Sheet Tab Strip + Search */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-[#c8963e]/30 bg-[#f2e7d2] px-4 py-2.5 sm:px-6">
                <div role="tablist" aria-label="Excel workbook sheets" className="flex items-center gap-2">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeSheet === 'Department_Scores'}
                    onClick={() => setActiveSheet('Department_Scores')}
                    className={`inline-flex items-center gap-1.5 rounded-t-xl rounded-b-lg px-3.5 py-2 text-xs font-bold border transition-all cursor-pointer ${
                      activeSheet === 'Department_Scores'
                        ? 'bg-[#fbf7ef] text-[#14532d] border-[#10b981]/55 shadow-xs'
                        : 'bg-[#e8dac0]/70 text-[#5c361d] border-[#c8963e]/30 hover:bg-[#fbf7ef]/70'
                    }`}
                  >
                    <span>Department_Scores</span>
                    <span className="rounded-full bg-[#10b981]/15 px-1.5 py-0.5 text-[10px] tabular-nums text-[#065f46]">
                      {departmentRows.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeSheet === 'Event_Results'}
                    onClick={() => setActiveSheet('Event_Results')}
                    className={`inline-flex items-center gap-1.5 rounded-t-xl rounded-b-lg px-3.5 py-2 text-xs font-bold border transition-all cursor-pointer ${
                      activeSheet === 'Event_Results'
                        ? 'bg-[#fbf7ef] text-[#14532d] border-[#10b981]/55 shadow-xs'
                        : 'bg-[#e8dac0]/70 text-[#5c361d] border-[#c8963e]/30 hover:bg-[#fbf7ef]/70'
                    }`}
                  >
                    <span>Event_Results</span>
                    <span className="rounded-full bg-[#10b981]/15 px-1.5 py-0.5 text-[10px] tabular-nums text-[#065f46]">
                      {eventRows.length}
                    </span>
                  </button>
                </div>

                {activeSheet === 'Event_Results' && (
                  <div className="relative w-full sm:w-64">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8e671c]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={sheetSearch}
                      onChange={(e) => setSheetSearch(e.target.value)}
                      placeholder="Filter rows in sheet..."
                      aria-label="Filter Event_Results sheet rows"
                      className="w-full rounded-lg border border-[#c8963e]/40 bg-[#fbf7ef] py-1.5 pl-8.5 pr-3 text-xs text-[#2c1810] placeholder:text-[#8c6748] focus:border-[#10b981] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Spreadsheet Table Area (touch-scrollable horizontally on mobile, zero page overflow) */}
              <div className="w-full overflow-x-auto max-h-[420px] overflow-y-auto">
                {activeSheet === 'Department_Scores' ? (
                  <table className="w-full min-w-[580px] border-collapse text-left text-xs sm:text-sm">
                    <thead className="sticky top-0 z-10 bg-[#2c1810] text-[#f5d278]">
                      <tr>
                        <th className="w-10 border-b border-r border-[#c8963e]/30 px-2.5 py-2.5 text-center font-mono text-[11px] text-[#c8963e]">
                          #
                        </th>
                        {DEPARTMENT_SHEET_HEADERS.map((col) => (
                          <th
                            key={col}
                            className="border-b border-r border-[#c8963e]/25 px-3.5 py-2.5 font-display text-[11px] font-bold uppercase tracking-wider whitespace-nowrap last:border-r-0"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#c8963e]/20 bg-[#fbf7ef]">
                      {departmentRows.map((row, idx) => {
                        const deptMeta = DEPARTMENT_MAP[row.Department]
                        return (
                          <tr
                            key={row.Department}
                            className={idx % 2 === 0 ? 'bg-[#fbf7ef]' : 'bg-[#f6efe2]/75'}
                          >
                            <td className="border-r border-[#c8963e]/20 bg-[#efe4ce]/65 px-2.5 py-2.5 text-center font-mono text-[11px] text-[#7a522c]">
                              {idx + 1}
                            </td>
                            <td className="border-r border-[#c8963e]/20 px-3.5 py-2.5 font-display font-bold text-[#2c1810] tabular-nums">
                              #{row.Rank}
                            </td>
                            <td className="border-r border-[#c8963e]/20 px-3.5 py-2.5 font-semibold text-[#2c1810]">
                              <span className="inline-flex items-center gap-2">
                                <span
                                  className="h-2.5 w-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: deptMeta?.accent || '#c8963e' }}
                                />
                                <span>{row.Department}</span>
                              </span>
                            </td>
                            <td className="border-r border-[#c8963e]/20 px-3.5 py-2.5 font-display font-bold text-[#4e140c] tabular-nums">
                              {row['Total Score']}
                            </td>
                            <td className="border-r border-[#c8963e]/20 px-3.5 py-2.5 font-semibold text-[#854d0e] tabular-nums">
                              {row['1st']}
                            </td>
                            <td className="border-r border-[#c8963e]/20 px-3.5 py-2.5 font-semibold text-[#4b5563] tabular-nums">
                              {row['2nd']}
                            </td>
                            <td className="px-3.5 py-2.5 font-semibold text-[#9a3412] tabular-nums">
                              {row['3rd']}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                    <tfoot className="bg-[#efe4ce] border-t-2 border-[#c8963e]/50 font-bold text-[#2c1810]">
                      <tr>
                        <td className="border-r border-[#c8963e]/25 px-2.5 py-2.5 text-center font-mono text-[11px] text-[#7a522c]">
                          Σ
                        </td>
                        <td className="border-r border-[#c8963e]/25 px-3.5 py-2.5 text-xs uppercase tracking-wider">
                          Total
                        </td>
                        <td className="border-r border-[#c8963e]/25 px-3.5 py-2.5 text-xs text-[#6a3f22]">
                          All 6 Academic Departments
                        </td>
                        <td className="border-r border-[#c8963e]/25 px-3.5 py-2.5 font-display text-[#4e140c] tabular-nums">
                          {totals.score}
                        </td>
                        <td className="border-r border-[#c8963e]/25 px-3.5 py-2.5 tabular-nums">
                          {totals.first}
                        </td>
                        <td className="border-r border-[#c8963e]/25 px-3.5 py-2.5 tabular-nums">
                          {totals.second}
                        </td>
                        <td className="px-3.5 py-2.5 tabular-nums">{totals.third}</td>
                      </tr>
                    </tfoot>
                  </table>
                ) : (
                  <table className="w-full min-w-[1160px] border-collapse text-left text-xs">
                    <thead className="sticky top-0 z-10 bg-[#2c1810] text-[#f5d278]">
                      <tr>
                        <th className="w-10 border-b border-r border-[#c8963e]/30 px-2 py-2.5 text-center font-mono text-[11px] text-[#c8963e]">
                          #
                        </th>
                        {EVENT_RESULTS_SHEET_HEADERS.map((col) => (
                          <th
                            key={col}
                            className="border-b border-r border-[#c8963e]/25 px-3 py-2.5 font-display text-[10px] font-bold uppercase tracking-wider whitespace-nowrap"
                          >
                            {col}
                          </th>
                        ))}
                        <th className="border-b border-[#c8963e]/25 px-3 py-2.5 font-display text-[10px] font-bold uppercase tracking-wider text-right whitespace-nowrap">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#c8963e]/20 bg-[#fbf7ef]">
                      {filteredEventRows.length > 0 ? (
                        filteredEventRows.map((row, idx) => {
                          const raw = row._raw
                          const isConfirming = confirmDeleteId === raw.id
                          return (
                            <tr
                              key={raw.id}
                              className={`${
                                idx % 2 === 0 ? 'bg-[#fbf7ef]' : 'bg-[#f6efe2]/75'
                              } hover:bg-[#f3e6cc]/75`}
                            >
                              <td className="border-r border-[#c8963e]/20 bg-[#efe4ce]/65 px-2 py-2 text-center font-mono text-[11px] text-[#7a522c]">
                                {idx + 1}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 font-semibold text-[#2c1810] whitespace-nowrap">
                                {row['Event Name']}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 whitespace-nowrap">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    row.Category === 'Group'
                                      ? 'bg-[#dc2626]/12 text-[#991b1b]'
                                      : 'bg-[#0d9488]/12 text-[#0f5c55]'
                                  }`}
                                >
                                  {row.Category}
                                </span>
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 font-display font-bold text-[#4e140c] whitespace-nowrap">
                                {row.Position}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 font-mono text-[11px] text-[#553019] whitespace-nowrap">
                                {row['Chest No.']}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 text-[#2c1810] max-w-[230px] truncate">
                                {row['Participant / Team Members']}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 font-semibold text-[#2c1810] whitespace-nowrap">
                                {row.Department}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 font-display font-bold text-[#4e140c] tabular-nums">
                                {row.Score}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 text-[#5c361d] whitespace-nowrap">
                                {row.Stage}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 text-[#5c361d] whitespace-nowrap">
                                {row['Place / Venue']}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 text-[#5c361d] whitespace-nowrap">
                                {row.Date}
                              </td>
                              <td className="border-r border-[#c8963e]/20 px-3 py-2 text-[#5c361d] tabular-nums whitespace-nowrap">
                                {row.Time}
                              </td>
                              <td className="px-3 py-2 text-right whitespace-nowrap">
                                {isConfirming ? (
                                  <span className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="rounded px-2 py-0.5 text-[10px] font-semibold bg-[#efe4ce] text-[#4e140c] cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await onDeleteResult?.(raw.id)
                                        setConfirmDeleteId(null)
                                      }}
                                      className="rounded px-2 py-0.5 text-[10px] font-semibold bg-[#dc2626] text-white cursor-pointer"
                                    >
                                      Delete
                                    </button>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => onEditResult?.(raw)}
                                      title="Edit row"
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#c8963e]/40 bg-[#f6efe2] text-[#4e140c] hover:bg-[#4e140c] hover:text-[#f5d278] transition-colors cursor-pointer"
                                    >
                                      <Pencil className="h-3 w-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(raw.id)}
                                      title="Delete row"
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#dc2626]/35 bg-[#dc2626]/8 text-[#991b1b] hover:bg-[#dc2626] hover:text-white transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </span>
                                )}
                              </td>
                            </tr>
                          )
                        })
                      ) : (
                        <tr>
                          <td
                            colSpan={EVENT_RESULTS_SHEET_HEADERS.length + 2}
                            className="px-6 py-8 text-center text-sm text-[#6e4628]"
                          >
                            No event result rows found. Click <strong>Add Row</strong> above to
                            publish a result.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Spreadsheet Status Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#c8963e]/30 bg-[#f2e7d2]/85 px-4 py-2 sm:px-6 text-[11px] font-medium text-[#643d22]">
                <span>
                  Exact preview of exported workbook:{' '}
                  <strong className="text-[#2c1810]">
                    Sheet 1: Department_Scores • Sheet 2: Event_Results
                  </strong>
                </span>
                <span className="text-[#7d5228]">
                  Scroll horizontally on mobile to inspect all 11 columns
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
