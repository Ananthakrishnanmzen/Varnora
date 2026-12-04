/**
 * Precision PDF Certificate Generator for VARNORA — Arts Day 2026
 * Uses public/certificate.pdf (A4 Landscape: 841.89 x 595.28 pt) as exact template.
 * Lazily imports pdf-lib so initial page load stays fast.
 */

const TEMPLATE_URL = '/certificate.pdf'

const POSITION_WORD = {
  '1st': 'First',
  '2nd': 'Second',
  '3rd': 'Third',
}

// Measured directly from public/certificate.pdf (841.89 x 595.28 pt, 1600 x 1131 image)
const LAYOUT = {
  // Line 1: "This is to certify that Mr./Ms. [.........] has secured"
  nameSlot: {
    xStart: 338,
    xEnd: 604,
    baselineY: 373.0,
    maxFontSize: 19,
    minFontSize: 11.5,
  },
  // Line 2 left: "First / Second / Third" -> cleanly masked & replaced with winning word
  positionSlot: {
    maskX: 144,
    maskY: 325.5,
    maskWidth: 140,
    maskHeight: 20,
    xStart: 146,
    xEnd: 280,
    baselineY: 336.2,
    underlineY: 332.1,
    fontSize: 16,
  },
  // Line 2 right: "place for the event [.........] conducted"
  eventSlot: {
    xStart: 407,
    xEnd: 616,
    baselineY: 336.8,
    maxFontSize: 16.5,
    minFontSize: 10.5,
  },
  // Sampled warm cream parchment background behind "First / Second / Third"
  parchmentRgb: [254 / 255, 248 / 255, 226 / 255],
  // Deep temple-wood brown ink matching printed certificate typography
  inkRgb: [64 / 255, 24 / 255, 16 / 255],
  // Warm brown-gold matching original certificate dotted lines
  dotLineRgb: [108 / 255, 82 / 255, 58 / 255],
}

let cachedTemplateBytesPromise = null

async function loadTemplateBytes() {
  if (!cachedTemplateBytesPromise) {
    cachedTemplateBytesPromise = fetch(TEMPLATE_URL).then(async (res) => {
      if (!res.ok) {
        throw new Error(`Unable to load certificate template (${res.status})`)
      }
      return new Uint8Array(await res.arrayBuffer())
    })
  }
  return cachedTemplateBytesPromise
}

/**
 * Splits a multi-member participant string (e.g., "Adithya, Durkhya" or
 * "Annmary Benny, Archana Ramachandran, Amrita Mayur") into clean individual names
 * so each winning team member gets their own personalized certificate.
 */
export function splitWinnerNames(participantsText = '') {
  const cleaned = String(participantsText || '')
    .replace(/\s*\(\d+\)\s*$/g, '')
    .replace(/\s*&\s*Team\b/gi, '')
    .trim()

  if (!cleaned) return ['Participant']

  const parts = cleaned
    .split(/\s*,\s*|\s+&\s+|\s*;\s*/)
    .map((p) => p.trim())
    .filter(Boolean)

  return parts.length > 0 ? parts : [cleaned]
}

function fitTextSize(font, text, maxWidth, maxFontSize, minFontSize) {
  let size = maxFontSize
  while (size > minFontSize && font.widthOfTextAtSize(text, size) > maxWidth) {
    size -= 0.5
  }
  return size
}

function stampCertificatePage(page, fonts, { winnerName, position, eventName }, rgb) {
  const { boldSerif, italicBoldSerif } = fonts

  const ink = rgb(...LAYOUT.inkRgb)
  const parchment = rgb(...LAYOUT.parchmentRgb)
  const dotLine = rgb(...LAYOUT.dotLineRgb)

  // 1. Winner Name centered above Line 1 dotted line
  const cleanName = String(winnerName || '').trim() || 'Winner'
  const nameMaxWidth = LAYOUT.nameSlot.xEnd - LAYOUT.nameSlot.xStart - 10
  const nameFontSize = fitTextSize(
    italicBoldSerif,
    cleanName,
    nameMaxWidth,
    LAYOUT.nameSlot.maxFontSize,
    LAYOUT.nameSlot.minFontSize,
  )
  const nameWidth = italicBoldSerif.widthOfTextAtSize(cleanName, nameFontSize)
  const nameX =
    LAYOUT.nameSlot.xStart + (LAYOUT.nameSlot.xEnd - LAYOUT.nameSlot.xStart - nameWidth) / 2

  page.drawText(cleanName, {
    x: nameX,
    y: LAYOUT.nameSlot.baselineY,
    size: nameFontSize,
    font: italicBoldSerif,
    color: ink,
  })

  // 2. Winning Position ("First" / "Second" / "Third") replacing "First / Second / Third"
  const posWord = POSITION_WORD[position] || position || 'First'
  page.drawRectangle({
    x: LAYOUT.positionSlot.maskX,
    y: LAYOUT.positionSlot.maskY,
    width: LAYOUT.positionSlot.maskWidth,
    height: LAYOUT.positionSlot.maskHeight,
    color: parchment,
  })

  // Subtle dotted underline aligned cleanly with the template's original dotted line
  page.drawLine({
    start: { x: LAYOUT.positionSlot.xStart + 1, y: LAYOUT.positionSlot.underlineY },
    end: { x: LAYOUT.positionSlot.xEnd - 2, y: LAYOUT.positionSlot.underlineY },
    thickness: 0.75,
    color: dotLine,
    dashArray: [1.1, 2.0],
  })

  const posWidth = boldSerif.widthOfTextAtSize(posWord, LAYOUT.positionSlot.fontSize)
  const posX =
    LAYOUT.positionSlot.xStart +
    (LAYOUT.positionSlot.xEnd - LAYOUT.positionSlot.xStart - posWidth) / 2

  page.drawText(posWord, {
    x: posX,
    y: LAYOUT.positionSlot.baselineY,
    size: LAYOUT.positionSlot.fontSize,
    font: boldSerif,
    color: ink,
  })

  // 3. Event Name centered above Line 2 dotted line
  const cleanEvent = String(eventName || '').trim() || 'Arts Day Event'
  const eventMaxWidth = LAYOUT.eventSlot.xEnd - LAYOUT.eventSlot.xStart - 8
  const eventFontSize = fitTextSize(
    boldSerif,
    cleanEvent,
    eventMaxWidth,
    LAYOUT.eventSlot.maxFontSize,
    LAYOUT.eventSlot.minFontSize,
  )
  const eventWidth = boldSerif.widthOfTextAtSize(cleanEvent, eventFontSize)
  const eventX =
    LAYOUT.eventSlot.xStart + (LAYOUT.eventSlot.xEnd - LAYOUT.eventSlot.xStart - eventWidth) / 2

  page.drawText(cleanEvent, {
    x: eventX,
    y: LAYOUT.eventSlot.baselineY,
    size: eventFontSize,
    font: boldSerif,
    color: ink,
  })
}

/**
 * Generates a PDF (Uint8Array) containing one or more personalized certificates.
 * @param {Array<{ winnerName: string, position: string, eventName: string }>} entries
 * @param {Uint8Array} [templateBytesOverride] - Optional override for Node tests
 */
export async function generateCertificatesPdfBytes(entries = [], templateBytesOverride = null) {
  if (!entries.length) {
    throw new Error('No certificate entries provided.')
  }

  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const templateBytes = templateBytesOverride || (await loadTemplateBytes())

  const outputDoc = await PDFDocument.create()
  const boldSerif = await outputDoc.embedFont(StandardFonts.TimesRomanBold)
  const italicBoldSerif = await outputDoc.embedFont(StandardFonts.TimesRomanBoldItalic)
  const fonts = { boldSerif, italicBoldSerif }

  const templateDoc = await PDFDocument.load(templateBytes)

  for (const entry of entries) {
    const [copiedPage] = await outputDoc.copyPages(templateDoc, [0])
    outputDoc.addPage(copiedPage)
    stampCertificatePage(copiedPage, fonts, entry, rgb)
  }

  outputDoc.setTitle('VARNORA 2026 — Certificate of Achievement')
  outputDoc.setAuthor('Santhigiri College of Computer Sciences')

  return outputDoc.save()
}

function sanitizeFilePart(text = '') {
  return String(text)
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48)
}

export function triggerPdfDownload(pdfBytes, filename) {
  const blob = new Blob([pdfBytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

export async function downloadSingleCertificate({ winnerName, position, eventName }) {
  const bytes = await generateCertificatesPdfBytes([{ winnerName, position, eventName }])
  const safeEvent = sanitizeFilePart(eventName)
  const safeName = sanitizeFilePart(winnerName)
  const filename = `VARNORA_2026_${safeEvent}_${position}_${safeName}.pdf`
  triggerPdfDownload(bytes, filename)
  return filename
}

export async function downloadBulkCertificates(entries, label = 'Event_Winners') {
  const bytes = await generateCertificatesPdfBytes(entries)
  const safeLabel = sanitizeFilePart(label)
  const filename = `VARNORA_2026_Certificates_${safeLabel}.pdf`
  triggerPdfDownload(bytes, filename)
  return filename
}

export async function createCertificatePreviewUrl({ winnerName, position, eventName }) {
  const bytes = await generateCertificatesPdfBytes([{ winnerName, position, eventName }])
  const blob = new Blob([bytes], { type: 'application/pdf' })
  return URL.createObjectURL(blob)
}
