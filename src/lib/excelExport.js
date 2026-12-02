import { computeDepartmentStandings } from '../data/festivalData'

const POSITION_ORDER = { '1st': 1, '2nd': 2, '3rd': 3 }

export const DEPARTMENT_SHEET_HEADERS = [
  'Rank',
  'Department',
  'Total Score',
  '1st',
  '2nd',
  '3rd',
]

export const EVENT_RESULTS_SHEET_HEADERS = [
  'Event Name',
  'Category',
  'Position',
  'Chest No.',
  'Participant / Team Members',
  'Department',
  'Score',
  'Stage',
  'Place / Venue',
  'Date',
  'Time',
]

/**
 * Single source of truth for both the Admin live Excel Sheet preview
 * and the exported .xlsx workbook sheets.
 */
export function buildExcelWorkbookData(results = []) {
  const standings = computeDepartmentStandings(results)

  const departmentRows = standings.map((dept) => ({
    Rank: dept.rank,
    Department: dept.name,
    'Total Score': dept.totalScore,
    '1st': dept.firstCount,
    '2nd': dept.secondCount,
    '3rd': dept.thirdCount,
  }))

  const sortedResults = [...results].sort((a, b) => {
    const dateCompare = (a.date || '').localeCompare(b.date || '')
    if (dateCompare !== 0) return dateCompare
    const eventCompare = (a.eventName || '').localeCompare(b.eventName || '')
    if (eventCompare !== 0) return eventCompare
    return (POSITION_ORDER[a.position] || 99) - (POSITION_ORDER[b.position] || 99)
  })

  const eventRows = sortedResults.map((r) => ({
    _raw: r,
    'Event Name': r.eventName,
    Category: r.category === 'group' ? 'Group' : 'Individual',
    Position: r.position,
    'Chest No.': r.chestNumbers,
    'Participant / Team Members': r.participants,
    Department: r.department,
    Score: Number(r.score) || 0,
    Stage: r.stage,
    'Place / Venue': r.venue,
    Date: r.date,
    Time: r.time,
  }))

  return {
    departmentRows,
    eventRows,
    sortedResults,
  }
}

/**
 * Exports all VARNORA 2026 department totals and event results to a formatted Excel (.xlsx) workbook.
 * Lazily imports SheetJS (xlsx) on demand so initial mobile load stays fast.
 */
export async function exportResultsToExcel(results = []) {
  const XLSX = await import('xlsx')
  const { departmentRows, eventRows } = buildExcelWorkbookData(results)

  const cleanEventRows =
    eventRows.length > 0
      ? eventRows.map(({ _raw, ...cols }) => cols)
      : [
          {
            'Event Name': 'No results published yet',
            Category: '',
            Position: '',
            'Chest No.': '',
            'Participant / Team Members': '',
            Department: '',
            Score: '',
            Stage: '',
            'Place / Venue': '',
            Date: '',
            Time: '',
          },
        ]

  const workbook = XLSX.utils.book_new()

  const deptSheet = XLSX.utils.json_to_sheet(departmentRows, {
    header: DEPARTMENT_SHEET_HEADERS,
  })
  deptSheet['!cols'] = [
    { wch: 8 },
    { wch: 30 },
    { wch: 14 },
    { wch: 8 },
    { wch: 8 },
    { wch: 8 },
  ]

  const eventSheet = XLSX.utils.json_to_sheet(cleanEventRows, {
    header: EVENT_RESULTS_SHEET_HEADERS,
  })
  eventSheet['!cols'] = [
    { wch: 28 },
    { wch: 13 },
    { wch: 10 },
    { wch: 18 },
    { wch: 34 },
    { wch: 28 },
    { wch: 9 },
    { wch: 24 },
    { wch: 24 },
    { wch: 18 },
    { wch: 20 },
  ]

  XLSX.utils.book_append_sheet(workbook, deptSheet, 'Department_Scores')
  XLSX.utils.book_append_sheet(workbook, eventSheet, 'Event_Results')

  XLSX.writeFile(workbook, 'VARNORA_2026_Santhigiri_Results.xlsx')
}
