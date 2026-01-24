import fs from 'fs/promises'

const MAX_PAGES = 30

function cleanText(raw) {
  if (!raw) return ''

  // Normalise newlines
  let text = String(raw).replace(/\r\n?/g, '\n')

  // Collapse multiple blank lines
  text = text.replace(/\n{2,}/g, '\n')

  // Split, trim, drop empties
  const parts = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  // Join into a single paragraph-like string and collapse extra spaces
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

async function extractWithPdfParse(buffer) {
  const mod = await import('pdf-parse')
  const pdfParse = /** @type {(buffer: Buffer, options?: any) => Promise<{ text: string }>} */ (mod.default || mod)
  const data = await pdfParse(buffer, { max: MAX_PAGES })
  return cleanText(data.text)
}

async function extractWithPdfJs(buffer) {
  // Secure / encrypted / tricky PDFs: use pdf.js directly and extract per-page text content
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.js')
  const pdfjsLib = pdfjs?.default || pdfjs

  const loadingTask = pdfjsLib.getDocument({
    data: buffer,
    password: process.env.PDF_PASSWORD || undefined,
  })

  const doc = await loadingTask.promise
  const pageCount = Math.min(doc.numPages, MAX_PAGES)

  const pagesText = []
  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const page = await doc.getPage(pageNum)
    const content = await page.getTextContent()
    const strings = (content.items || [])
      .map((it) => (typeof it?.str === 'string' ? it.str : ''))
      .filter(Boolean)
    pagesText.push(strings.join(' '))
  }

  return cleanText(pagesText.join('\n'))
}

export async function extractPDFText(filePath) {
  const buffer = await fs.readFile(filePath)

  try {
    // 1) Normal path: works for most standard PDFs
    const text = await extractWithPdfParse(buffer)
    if (text && text.length > 0) return text
  } catch (err) {
    // fall through to secure/edge-case fallback
  }

  // 2) Fallback: secure/edge-case extraction via pdf.js, limited to first 30 pages
  return await extractWithPdfJs(buffer)
}

