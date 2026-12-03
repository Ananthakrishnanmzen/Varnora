export const COLLEGE_INFO = {
  festivalName: 'VARNORA',
  edition: 'Arts Day 2026',
  tagline: 'Where Colours Meet Culture',
  collegeName: 'Santhigiri College of Computer Sciences',
  accreditations: [
    'Affiliated to M.G. University',
    'Approved by AICTE',
    'Accredited by NAAC',
    'IQAC',
  ],
  datesDisplay: '03 & 04 December 2026',
  day1Date: '03 December 2026',
  day2Date: '04 December 2026',
}

export const DEPARTMENTS = [
  {
    id: 'animation-graphic-design',
    name: 'Animation & Graphic Design',
    shortName: 'Animation & GD',
    code: 'AGD',
    accent: '#7c3aed',
    gradient: 'from-[#7c3aed] via-[#8b5cf6] to-[#6d28d9]',
  },
  {
    id: 'commerce',
    name: 'Commerce',
    shortName: 'Commerce',
    code: 'COM',
    accent: '#d97706',
    gradient: 'from-[#f59e0b] via-[#fbbf24] to-[#b45309]',
  },
  {
    id: 'computer-science',
    name: 'Computer Science',
    shortName: 'Computer Science',
    code: 'CS',
    accent: '#0d9488',
    gradient: 'from-[#0d9488] via-[#14b8a6] to-[#0f766e]',
  },
  {
    id: 'management',
    name: 'Management',
    shortName: 'Management',
    code: 'MGT',
    accent: '#dc2626',
    gradient: 'from-[#dc2626] via-[#ef4444] to-[#b91c1c]',
  },
  {
    id: 'psychology',
    name: 'Psychology',
    shortName: 'Psychology',
    code: 'PSY',
    accent: '#db2777',
    gradient: 'from-[#db2777] via-[#ec4899] to-[#9d174d]',
  },
  {
    id: 'social-work',
    name: 'Social Work',
    shortName: 'Social Work',
    code: 'SW',
    accent: '#059669',
    gradient: 'from-[#059669] via-[#10b981] to-[#047857]',
  },
]

export const DEPARTMENT_NAMES = DEPARTMENTS.map((d) => d.name)

export const DEPARTMENT_MAP = Object.fromEntries(DEPARTMENTS.map((d) => [d.name, d]))

export const POSITIONS = ['1st', '2nd', '3rd']

export const SCORE_RULES = {
  individual: {
    '1st': 5,
    '2nd': 3,
    '3rd': 1,
  },
  group: {
    '1st': 10,
    '2nd': 6,
    '3rd': 2,
  },
}

export function calculateDefaultPoints(category, position) {
  const cat = category === 'group' ? 'group' : 'individual'
  return SCORE_RULES[cat]?.[position] ?? 0
}

export const STAGES = [
  {
    id: 'stage-1',
    name: 'Stage 1 — Samanvaya',
    shortName: 'Samanvaya',
    venue: 'Indoor Stadium',
    accent: '#dc2626',
  },
  {
    id: 'stage-2',
    name: 'Stage 2 — Shyama',
    shortName: 'Shyama',
    venue: 'Marian Auditorium',
    accent: '#7c3aed',
  },
  {
    id: 'stage-3',
    name: 'Stage 3 — Haritha',
    shortName: 'Haritha',
    venue: 'Seminar Hall',
    accent: '#0d9488',
  },
  {
    id: 'stage-4',
    name: 'Stage 4 — Shwetha',
    shortName: 'Shwetha',
    venue: 'Class Room',
    accent: '#d97706',
  },
  {
    id: 'stage-5',
    name: 'Stage 5 — Lohitha',
    shortName: 'Lohitha',
    venue: 'Class Room',
    accent: '#b91c1c',
  },
  {
    id: 'off-stage',
    name: 'Off-Stage',
    shortName: 'Off-Stage',
    venue: 'Campus / Off-Stage Area',
    accent: '#059669',
  },
]

export const STAGE_MAP = Object.fromEntries(STAGES.map((s) => [s.id, s]))

function makeEvent({
  id,
  name,
  day,
  date,
  dateISO,
  stageId,
  time,
  startMin,
  endMin,
  category,
}) {
  const stage = STAGE_MAP[stageId]
  return {
    id,
    name,
    day,
    date,
    dateISO,
    stageId,
    stage: stage.name,
    stageShort: stage.shortName,
    venue: stage.venue,
    accent: stage.accent,
    time,
    startMin,
    endMin,
    category, // 'group' | 'individual' | 'break'
  }
}

export const SCHEDULE_EVENTS = [
  // =================================================================
  // DAY 1 — 03 DECEMBER 2026
  // =================================================================
  // Stage 1 — Samanvaya (Indoor Stadium)
  makeEvent({
    id: 'd1-s1-thiruvathirakali',
    name: 'Thiruvathirakali',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-1',
    time: '9:30 AM – 10:30 AM',
    startMin: 9 * 60 + 30,
    endMin: 10 * 60 + 30,
    category: 'group',
  }),
  makeEvent({
    id: 'd1-s1-duffumuttu',
    name: 'Duffumuttu',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-1',
    time: '10:30 AM – 11:00 AM',
    startMin: 10 * 60 + 30,
    endMin: 11 * 60,
    category: 'group',
  }),
  makeEvent({
    id: 'd1-s1-cine-chain-song',
    name: 'Cine-Chain Song',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-1',
    time: '11:00 AM – 12:00 PM',
    startMin: 11 * 60,
    endMin: 12 * 60,
    category: 'group',
  }),
  makeEvent({
    id: 'd1-s1-vanchippattu',
    name: 'Vanchippattu',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-1',
    time: '12:00 PM – 12:45 PM',
    startMin: 12 * 60,
    endMin: 12 * 60 + 45,
    category: 'group',
  }),
  makeEvent({
    id: 'd1-s1-lunch-break',
    name: 'Lunch Break',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-1',
    time: '12:45 PM – 1:15 PM',
    startMin: 12 * 60 + 45,
    endMin: 13 * 60 + 15,
    category: 'break',
  }),
  makeEvent({
    id: 'd1-s1-nadanpattu',
    name: 'Nadanpattu',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-1',
    time: '1:15 PM – 2:15 PM',
    startMin: 13 * 60 + 15,
    endMin: 14 * 60 + 15,
    category: 'group',
  }),
  makeEvent({
    id: 'd1-s1-oppana',
    name: 'Oppana',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-1',
    time: '2:15 PM – 2:45 PM',
    startMin: 14 * 60 + 15,
    endMin: 14 * 60 + 45,
    category: 'group',
  }),
  makeEvent({
    id: 'd1-s1-cinematic-dance',
    name: 'Cinematic Dance',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-1',
    time: '2:45 PM – 4:00 PM',
    startMin: 14 * 60 + 45,
    endMin: 16 * 60,
    category: 'group',
  }),
  makeEvent({
    id: 'd1-s1-margamkali',
    name: 'Margamkali',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-1',
    time: '4:00 PM – 4:15 PM',
    startMin: 16 * 60,
    endMin: 16 * 60 + 15,
    category: 'group',
  }),

  // Stage 2 — Shyama (Marian Auditorium)
  makeEvent({
    id: 'd1-s2-mappilappattu',
    name: 'Mappilappattu',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-2',
    time: '9:30 AM – 10:12 AM',
    startMin: 9 * 60 + 30,
    endMin: 10 * 60 + 12,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s2-mono-act',
    name: 'Mono Act',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-2',
    time: '10:12 AM – 10:18 AM',
    startMin: 10 * 60 + 12,
    endMin: 10 * 60 + 18,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s2-bharathanatyam',
    name: 'Bharathanatyam',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-2',
    time: '10:18 AM – 10:36 AM',
    startMin: 10 * 60 + 18,
    endMin: 10 * 60 + 36,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s2-kadhaprasangam',
    name: 'Kadhaprasangam',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-2',
    time: '10:36 AM – 11:12 AM',
    startMin: 10 * 60 + 36,
    endMin: 11 * 60 + 12,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s2-folk-dance',
    name: 'Folk Dance',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-2',
    time: '11:12 AM – 11:30 AM',
    startMin: 11 * 60 + 12,
    endMin: 11 * 60 + 30,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s2-mimicry',
    name: 'Mimicry',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-2',
    time: '11:30 AM – 11:36 AM',
    startMin: 11 * 60 + 30,
    endMin: 11 * 60 + 36,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s2-mohiniyattam',
    name: 'Mohiniyattam',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-2',
    time: '11:36 AM – 11:42 AM',
    startMin: 11 * 60 + 36,
    endMin: 11 * 60 + 42,
    category: 'individual',
  }),

  // Stage 3 — Haritha (Seminar Hall)
  makeEvent({
    id: 'd1-s3-string-western',
    name: 'String Instrument (Western)',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-3',
    time: '9:30 AM – 9:54 AM',
    startMin: 9 * 60 + 30,
    endMin: 9 * 60 + 54,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s3-string-eastern',
    name: 'String Instrument (Eastern)',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-3',
    time: '9:54 AM – 10:06 AM',
    startMin: 9 * 60 + 54,
    endMin: 10 * 60 + 6,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s3-extempore-malayalam',
    name: 'Extempore (Malayalam)',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-3',
    time: '10:06 AM – 10:36 AM',
    startMin: 10 * 60 + 6,
    endMin: 10 * 60 + 36,
    category: 'individual',
  }),

  // Stage 4 — Shwetha (Class Room)
  makeEvent({
    id: 'd1-s4-elocution-malayalam',
    name: 'Elocution (Malayalam)',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-4',
    time: '9:30 AM – 10:18 AM',
    startMin: 9 * 60 + 30,
    endMin: 10 * 60 + 18,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s4-classical-music-male',
    name: 'Classical Music (Male)',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-4',
    time: '10:18 AM – 10:48 AM',
    startMin: 10 * 60 + 18,
    endMin: 10 * 60 + 48,
    category: 'individual',
  }),

  // Stage 5 — Lohitha (Class Room)
  makeEvent({
    id: 'd1-s5-recitation-hindi',
    name: 'Recitation (Hindi)',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-5',
    time: '9:30 AM – 10:12 AM',
    startMin: 9 * 60 + 30,
    endMin: 10 * 60 + 12,
    category: 'individual',
  }),
  makeEvent({
    id: 'd1-s5-recitation-malayalam',
    name: 'Recitation (Malayalam)',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'stage-5',
    time: '10:12 AM – 10:54 AM',
    startMin: 10 * 60 + 12,
    endMin: 10 * 60 + 54,
    category: 'individual',
  }),

  // Off-Stage (Campus / Off-Stage Area)
  makeEvent({
    id: 'd1-off-treasure-hunt',
    name: 'Treasure Hunt',
    day: 'Day 1',
    date: '03 December 2026',
    dateISO: '2026-12-03',
    stageId: 'off-stage',
    time: '2:00 PM – 3:00 PM',
    startMin: 14 * 60,
    endMin: 15 * 60,
    category: 'group',
  }),

  // =================================================================
  // DAY 2 — 04 DECEMBER 2026
  // =================================================================
  // Stage 1 — Samanvaya (Indoor Stadium)
  makeEvent({
    id: 'd2-s1-split-duet-dance',
    name: 'Split Duet Dance',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '9:30 AM – 10:30 AM',
    startMin: 9 * 60 + 30,
    endMin: 10 * 60 + 30,
    category: 'group',
  }),
  makeEvent({
    id: 'd2-s1-kolkali',
    name: 'Kolkali',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '10:30 AM – 10:45 AM',
    startMin: 10 * 60 + 30,
    endMin: 10 * 60 + 45,
    category: 'group',
  }),
  makeEvent({
    id: 'd2-s1-group-song-indian',
    name: 'Group Song (Indian)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '10:45 AM – 11:45 AM',
    startMin: 10 * 60 + 45,
    endMin: 11 * 60 + 45,
    category: 'group',
  }),
  makeEvent({
    id: 'd2-s1-kaikottikali',
    name: 'Kaikottikali',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '11:45 AM – 12:30 PM',
    startMin: 11 * 60 + 45,
    endMin: 12 * 60 + 30,
    category: 'group',
  }),
  makeEvent({
    id: 'd2-s1-skit',
    name: 'Skit',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '12:30 PM – 12:45 PM',
    startMin: 12 * 60 + 30,
    endMin: 12 * 60 + 45,
    category: 'group',
  }),
  makeEvent({
    id: 'd2-s1-lunch-break',
    name: 'Lunch Break',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '12:45 PM – 1:15 PM',
    startMin: 12 * 60 + 45,
    endMin: 13 * 60 + 15,
    category: 'break',
  }),
  makeEvent({
    id: 'd2-s1-western-group-song',
    name: 'Western Group Song',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '1:15 PM – 1:45 PM',
    startMin: 13 * 60 + 15,
    endMin: 13 * 60 + 45,
    category: 'group',
  }),
  makeEvent({
    id: 'd2-s1-group-dance',
    name: 'Group Dance',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '1:45 PM – 2:45 PM',
    startMin: 13 * 60 + 45,
    endMin: 14 * 60 + 45,
    category: 'group',
  }),
  makeEvent({
    id: 'd2-s1-mime',
    name: 'Mime',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '2:45 PM – 3:15 PM',
    startMin: 14 * 60 + 45,
    endMin: 15 * 60 + 15,
    category: 'group',
  }),
  makeEvent({
    id: 'd2-s1-fashion-show',
    name: 'Fashion Show',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-1',
    time: '3:15 PM – 4:30 PM',
    startMin: 15 * 60 + 15,
    endMin: 16 * 60 + 30,
    category: 'group',
  }),

  // Stage 2 — Shyama (Marian Auditorium)
  makeEvent({
    id: 'd2-s2-light-music-female',
    name: 'Light Music (Female)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-2',
    time: '9:30 AM – 10:30 AM',
    startMin: 9 * 60 + 30,
    endMin: 10 * 60 + 30,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s2-light-music-male',
    name: 'Light Music (Male)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-2',
    time: '10:30 AM – 10:48 AM',
    startMin: 10 * 60 + 30,
    endMin: 10 * 60 + 48,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s2-classical-music-female',
    name: 'Classical Music (Female)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-2',
    time: '10:48 AM – 11:18 AM',
    startMin: 10 * 60 + 48,
    endMin: 11 * 60 + 18,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s2-kuchippudi',
    name: 'Kuchippudi',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-2',
    time: '11:18 AM – 11:24 AM',
    startMin: 11 * 60 + 18,
    endMin: 11 * 60 + 24,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s2-kerala-nadanam',
    name: 'Kerala Nadanam',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-2',
    time: '11:24 AM – 11:30 AM',
    startMin: 11 * 60 + 24,
    endMin: 11 * 60 + 30,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s2-stand-up-comedy',
    name: 'Stand-up Comedy',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-2',
    time: '11:30 AM – 11:36 AM',
    startMin: 11 * 60 + 30,
    endMin: 11 * 60 + 36,
    category: 'individual',
  }),

  // Stage 3 — Haritha (Seminar Hall)
  makeEvent({
    id: 'd2-s3-wind-instrument',
    name: 'Wind Instrument',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-3',
    time: '9:30 AM – 10:06 AM',
    startMin: 9 * 60 + 30,
    endMin: 10 * 60 + 6,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s3-extempore-hindi',
    name: 'Extempore (Hindi)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-3',
    time: '10:06 AM – 10:12 AM',
    startMin: 10 * 60 + 6,
    endMin: 10 * 60 + 12,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s3-extempore-english',
    name: 'Extempore (English)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-3',
    time: '10:12 AM – 10:30 AM',
    startMin: 10 * 60 + 12,
    endMin: 10 * 60 + 30,
    category: 'individual',
  }),

  // Stage 4 — Shwetha (Class Room)
  makeEvent({
    id: 'd2-s4-elocution-english',
    name: 'Elocution (English)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-4',
    time: '9:30 AM – 10:18 AM',
    startMin: 9 * 60 + 30,
    endMin: 10 * 60 + 18,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s4-elocution-hindi',
    name: 'Elocution (Hindi)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-4',
    time: '10:18 AM – 10:36 AM',
    startMin: 10 * 60 + 18,
    endMin: 10 * 60 + 36,
    category: 'individual',
  }),

  // Stage 5 — Lohitha (Class Room)
  makeEvent({
    id: 'd2-s5-recitation-tamil',
    name: 'Recitation (Tamil)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-5',
    time: '9:30 AM – 9:42 AM',
    startMin: 9 * 60 + 30,
    endMin: 9 * 60 + 42,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s5-recitation-arabic',
    name: 'Recitation (Arabic)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-5',
    time: '9:42 AM – 10:12 AM',
    startMin: 9 * 60 + 42,
    endMin: 10 * 60 + 12,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s5-aksharaslokam',
    name: 'Aksharaslokam',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-5',
    time: '10:12 AM – 10:24 AM',
    startMin: 10 * 60 + 12,
    endMin: 10 * 60 + 24,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s5-recitation-english',
    name: 'Recitation (English)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-5',
    time: '10:24 AM – 11:00 AM',
    startMin: 10 * 60 + 24,
    endMin: 11 * 60,
    category: 'individual',
  }),
  makeEvent({
    id: 'd2-s5-elocution-tamil',
    name: 'Elocution (Tamil)',
    day: 'Day 2',
    date: '04 December 2026',
    dateISO: '2026-12-04',
    stageId: 'stage-5',
    time: '11:00 AM – 11:30 AM',
    startMin: 11 * 60,
    endMin: 11 * 60 + 30,
    category: 'individual',
  }),
]

export const COMPETITIVE_EVENTS = SCHEDULE_EVENTS.filter((e) => e.category !== 'break')

export const EVENT_MAP = Object.fromEntries(SCHEDULE_EVENTS.map((e) => [e.id, e]))

/**
 * Determine live event status ('Live Now' | 'Completed' | 'Upcoming'):
 * - Competitive events are marked 'Completed' ONLY after Admin publishes at least one result.
 * - Once a competitive event's scheduled start time is reached, it stays 'Live Now' even after
 *   its scheduled end time passes, until Admin publishes the result.
 * - Non-scoring breaks (Lunch Break) follow their scheduled clock window.
 */
export function getEventStatus(event, publishedEventIds, now = new Date()) {
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const todayISO = `${yyyy}-${mm}-${dd}`
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  if (event.category === 'break') {
    if (todayISO > event.dateISO) return 'Completed'
    if (todayISO < event.dateISO) return 'Upcoming'
    if (nowMinutes >= event.endMin) return 'Completed'
    if (nowMinutes >= event.startMin) return 'Live Now'
    return 'Upcoming'
  }

  if (publishedEventIds.has(event.id)) {
    return 'Completed'
  }

  if (todayISO > event.dateISO) {
    return 'Live Now'
  }
  if (todayISO === event.dateISO && nowMinutes >= event.startMin) {
    return 'Live Now'
  }

  return 'Upcoming'
}

/**
 * Compute live cumulative Department standings from published results.
 */
export function computeDepartmentStandings(results = []) {
  const stats = DEPARTMENTS.map((dept) => ({
    ...dept,
    totalScore: 0,
    individualScore: 0,
    groupScore: 0,
    firstCount: 0,
    secondCount: 0,
    thirdCount: 0,
    indFirst: 0,
    indSecond: 0,
    indThird: 0,
    grpFirst: 0,
    grpSecond: 0,
    grpThird: 0,
    resultsCount: 0,
  }))

  const byName = Object.fromEntries(stats.map((s) => [s.name, s]))

  for (const r of results) {
    const entry = byName[r.department]
    if (!entry) continue
    const pts = Number(r.score) || 0
    entry.totalScore += pts
    entry.resultsCount += 1

    const isGroup = r.category === 'group'
    if (isGroup) {
      entry.groupScore += pts
    } else {
      entry.individualScore += pts
    }

    if (r.position === '1st') {
      entry.firstCount += 1
      if (isGroup) entry.grpFirst += 1
      else entry.indFirst += 1
    } else if (r.position === '2nd') {
      entry.secondCount += 1
      if (isGroup) entry.grpSecond += 1
      else entry.indSecond += 1
    } else if (r.position === '3rd') {
      entry.thirdCount += 1
      if (isGroup) entry.grpThird += 1
      else entry.indThird += 1
    }
  }

  stats.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore
    if (b.firstCount !== a.firstCount) return b.firstCount - a.firstCount
    if (b.secondCount !== a.secondCount) return b.secondCount - a.secondCount
    if (b.thirdCount !== a.thirdCount) return b.thirdCount - a.thirdCount
    return a.name.localeCompare(b.name)
  })

  return stats.map((dept, index) => ({
    ...dept,
    rank: index + 1,
  }))
}

/**
 * Clean local fallback initial results (used only when Supabase env vars are not configured
 * and localStorage has not yet been initialized). Admin can freely add, edit, or delete all rows.
 */
export const INITIAL_DEMO_RESULTS = [
  {
    id: 'seed-1',
    eventId: 'd1-s1-thiruvathirakali',
    eventName: 'Thiruvathirakali',
    category: 'group',
    position: '1st',
    department: 'Computer Science',
    participants: 'Devika Nair, Meera Krishnan, Arya Menon & Team (8)',
    chestNumbers: 'CS-101 to CS-108',
    score: 10,
    stage: 'Stage 1 — Samanvaya',
    venue: 'Indoor Stadium',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:30 AM',
    createdAt: '2026-12-03T10:38:00.000Z',
  },
  {
    id: 'seed-2',
    eventId: 'd1-s1-thiruvathirakali',
    eventName: 'Thiruvathirakali',
    category: 'group',
    position: '2nd',
    department: 'Commerce',
    participants: 'Lakshmi Priya, Sneha George, Anjali V. & Team (8)',
    chestNumbers: 'COM-201 to COM-208',
    score: 6,
    stage: 'Stage 1 — Samanvaya',
    venue: 'Indoor Stadium',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:30 AM',
    createdAt: '2026-12-03T10:39:00.000Z',
  },
  {
    id: 'seed-3',
    eventId: 'd1-s1-thiruvathirakali',
    eventName: 'Thiruvathirakali',
    category: 'group',
    position: '3rd',
    department: 'Psychology',
    participants: 'Nandana Raj, Diya Thomas, Gopika S. & Team (8)',
    chestNumbers: 'PSY-301 to PSY-308',
    score: 2,
    stage: 'Stage 1 — Samanvaya',
    venue: 'Indoor Stadium',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:30 AM',
    createdAt: '2026-12-03T10:40:00.000Z',
  },
  {
    id: 'seed-4',
    eventId: 'd1-s2-mappilappattu',
    eventName: 'Mappilappattu',
    category: 'individual',
    position: '1st',
    department: 'Animation & Graphic Design',
    participants: 'Fathima Nihad',
    chestNumbers: 'AGD-114',
    score: 5,
    stage: 'Stage 2 — Shyama',
    venue: 'Marian Auditorium',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:12 AM',
    createdAt: '2026-12-03T10:20:00.000Z',
  },
  {
    id: 'seed-5',
    eventId: 'd1-s2-mappilappattu',
    eventName: 'Mappilappattu',
    category: 'individual',
    position: '2nd',
    department: 'Social Work',
    participants: 'Muhammed Ashiq K.',
    chestNumbers: 'SW-109',
    score: 3,
    stage: 'Stage 2 — Shyama',
    venue: 'Marian Auditorium',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:12 AM',
    createdAt: '2026-12-03T10:21:00.000Z',
  },
  {
    id: 'seed-6',
    eventId: 'd1-s2-mappilappattu',
    eventName: 'Mappilappattu',
    category: 'individual',
    position: '3rd',
    department: 'Management',
    participants: 'Albin Mathew',
    chestNumbers: 'MGT-122',
    score: 1,
    stage: 'Stage 2 — Shyama',
    venue: 'Marian Auditorium',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:12 AM',
    createdAt: '2026-12-03T10:22:00.000Z',
  },
  {
    id: 'seed-7',
    eventId: 'd1-s3-string-western',
    eventName: 'String Instrument (Western)',
    category: 'individual',
    position: '1st',
    department: 'Management',
    participants: 'Joel Sebastian',
    chestNumbers: 'MGT-108',
    score: 5,
    stage: 'Stage 3 — Haritha',
    venue: 'Seminar Hall',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 9:54 AM',
    createdAt: '2026-12-03T10:05:00.000Z',
  },
  {
    id: 'seed-8',
    eventId: 'd1-s3-string-western',
    eventName: 'String Instrument (Western)',
    category: 'individual',
    position: '2nd',
    department: 'Animation & Graphic Design',
    participants: 'Aron Jose',
    chestNumbers: 'AGD-105',
    score: 3,
    stage: 'Stage 3 — Haritha',
    venue: 'Seminar Hall',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 9:54 AM',
    createdAt: '2026-12-03T10:06:00.000Z',
  },
  {
    id: 'seed-9',
    eventId: 'd1-s4-elocution-malayalam',
    eventName: 'Elocution (Malayalam)',
    category: 'individual',
    position: '1st',
    department: 'Social Work',
    participants: 'Sreerag P. Nair',
    chestNumbers: 'SW-102',
    score: 5,
    stage: 'Stage 4 — Shwetha',
    venue: 'Class Room',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:18 AM',
    createdAt: '2026-12-03T10:26:00.000Z',
  },
  {
    id: 'seed-10',
    eventId: 'd1-s4-elocution-malayalam',
    eventName: 'Elocution (Malayalam)',
    category: 'individual',
    position: '2nd',
    department: 'Psychology',
    participants: 'Aparna Menon',
    chestNumbers: 'PSY-117',
    score: 3,
    stage: 'Stage 4 — Shwetha',
    venue: 'Class Room',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:18 AM',
    createdAt: '2026-12-03T10:27:00.000Z',
  },
  {
    id: 'seed-11',
    eventId: 'd1-s5-recitation-hindi',
    eventName: 'Recitation (Hindi)',
    category: 'individual',
    position: '1st',
    department: 'Commerce',
    participants: 'Riya Sharma',
    chestNumbers: 'COM-112',
    score: 5,
    stage: 'Stage 5 — Lohitha',
    venue: 'Class Room',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:12 AM',
    createdAt: '2026-12-03T10:19:00.000Z',
  },
  {
    id: 'seed-12',
    eventId: 'd1-s5-recitation-hindi',
    eventName: 'Recitation (Hindi)',
    category: 'individual',
    position: '2nd',
    department: 'Computer Science',
    participants: 'Abhinav Varma',
    chestNumbers: 'CS-119',
    score: 3,
    stage: 'Stage 5 — Lohitha',
    venue: 'Class Room',
    day: 'Day 1',
    date: '03 December 2026',
    time: '9:30 AM – 10:12 AM',
    createdAt: '2026-12-03T10:20:00.000Z',
  },
]
