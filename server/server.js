import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import fs from 'fs'
import multer from 'multer'
import path from 'path'
import { extractPDFText } from './utils/pdfExtractor.js'

dotenv.config()

const app = express()

const PORT = Number(process.env.PORT || 5000)
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

const uploadsDir = path.join(process.cwd(), 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  }),
)

app.get('/health', (req, res) => {
  res.json({ ok: true })
})

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const safeBase = String(file.originalname || 'upload.pdf').replace(/[^\w.\-]+/g, '_')
    const stamp = Date.now()
    cb(null, `${stamp}-${safeBase}`)
  },
})

const upload = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB
  },
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' || String(file.originalname || '').toLowerCase().endsWith('.pdf')
    if (!isPdf) return cb(new Error('Only PDF files are allowed'))
    cb(null, true)
  },
})

app.post('/upload', upload.single('file'), async (req, res, next) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded (field name must be "file")' })

  const filePath = req.file.path

  try {
    const text = await extractPDFText(filePath)

    // Best‑effort cleanup of temp file
    fs.promises
      .unlink(filePath)
      .catch(() => {
        /* ignore */
      })

    return res.json({ ok: true, text })
  } catch (err) {
    // Clean up file even on errors
    fs.promises
      .unlink(filePath)
      .catch(() => {
        /* ignore */
      })

    return next(err)
  }
})

// Basic error handler (including Multer + fileFilter errors)
app.use((err, req, res, next) => {
  console.error(err)
  res.status(400).json({ error: err?.message || 'Upload failed' })
})

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`)
  console.log(`CORS origin: ${CLIENT_ORIGIN}`)
})

