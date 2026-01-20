import UploadBox from './components/UploadBox.jsx'

export default function App() {
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-950/70 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-indigo-500/20 ring-1 ring-indigo-400/30" />
            <span className="font-semibold tracking-tight">Smart PDF AI</span>
          </div>
          <div className="text-sm text-slate-300">Upload → (server saves temporarily)</div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight">Smart PDF Extractor AI</h1>
          <p className="mt-2 text-slate-300">
            Upload a PDF and the server will store it temporarily. (Extraction/AI comes next.)
          </p>

          <div className="mt-8">
            <UploadBox />
          </div>
        </div>
      </main>
    </div>
  )
}
