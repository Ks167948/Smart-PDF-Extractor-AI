import { useMemo, useRef, useState } from 'react'

export default function UploadBox() {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [status, setStatus] = useState({ state: 'idle', message: '' })

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  const uploadUrl = useMemo(() => `${apiBase.replace(/\/$/, '')}/upload`, [apiBase])

  function pickFile() {
    inputRef.current?.click()
  }

  function isPdf(file) {
    return (
      file &&
      (file.type === 'application/pdf' || (typeof file.name === 'string' && file.name.toLowerCase().endsWith('.pdf')))
    )
  }

  async function upload(file) {
    if (!file) return
    if (!isPdf(file)) {
      setStatus({ state: 'error', message: 'Please upload a PDF file.' })
      return
    }

    setSelectedFile(file)
    setStatus({ state: 'uploading', message: 'Uploading…' })

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(uploadUrl, { method: 'POST', body: formData })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        throw new Error(data?.error || 'Upload failed')
      }

      setStatus({ state: 'success', message: `Uploaded: ${data.originalname || file.name}` })
    } catch (e) {
      setStatus({ state: 'error', message: e?.message || 'Upload failed' })
    }
  }

  function onDrop(e) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const file = e.dataTransfer?.files?.[0]
    upload(file)
  }

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => upload(e.target.files?.[0])}
      />

      <div
        onClick={pickFile}
        onDragEnter={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsDragging(true)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setIsDragging(false)
        }}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        className={[
          'cursor-pointer select-none rounded-2xl border border-dashed p-10 text-center transition',
          'bg-slate-900/40 border-slate-700 hover:border-slate-500 hover:bg-slate-900/60',
          isDragging ? 'border-indigo-400 bg-indigo-500/10' : '',
        ].join(' ')}
      >
        <div className="mx-auto max-w-md">
          <div className="text-lg font-semibold">Upload a PDF</div>
          <div className="mt-1 text-sm text-slate-300">Drag & drop here, or click to choose a file.</div>

          <div className="mt-6 text-xs text-slate-400">
            {selectedFile ? (
              <span>
                Selected: <span className="text-slate-200">{selectedFile.name}</span>
              </span>
            ) : (
              <span>Only PDF files are accepted.</span>
            )}
          </div>

          {status.state !== 'idle' && (
            <div
              className={[
                'mt-6 rounded-xl px-4 py-3 text-sm',
                status.state === 'success' ? 'bg-emerald-500/10 text-emerald-200 border border-emerald-400/30' : '',
                status.state === 'error' ? 'bg-rose-500/10 text-rose-200 border border-rose-400/30' : '',
                status.state === 'uploading' ? 'bg-slate-800 text-slate-200 border border-slate-700' : '',
              ].join(' ')}
            >
              {status.message}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

