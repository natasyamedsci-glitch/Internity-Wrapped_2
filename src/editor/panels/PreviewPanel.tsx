import { useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Download, FileArchive, Monitor, Play, RotateCcw, Smartphone, Upload } from 'lucide-react'
import { Btn, Card, inputCls } from '../ui'
import { useProject } from '../../store'
import { buildSlides } from '../../present/buildSlides'
import { PresentationStage, ScaledStage, stageSize } from '../../present/Stage'
import { download, exportBundle, importBundle, nodeToPng, slug, waitImages, zipFrames } from '../../lib/exporter'
import { putProject } from '../../lib/db'

export function PreviewPane({ index, setIndex, compact = false }: { index: number; setIndex: (i: number) => void; compact?: boolean }) {
  const { project } = useProject()
  const slides = useMemo(() => buildSlides(project), [project])
  const [portrait, setPortrait] = useState(false)
  const [replay, setReplay] = useState(0)
  const i = Math.min(index, slides.length - 1)
  const { W, H } = stageSize(portrait)
  return (
    <div className="grid gap-3">
      <div className="mx-auto w-full overflow-hidden rounded-3xl border-[6px] border-iw-wood bg-iw-night shadow-[0_18px_40px_rgba(23,38,79,.4)]" style={{ aspectRatio: `${W}/${H}`, maxHeight: compact ? 380 : 620, position: 'relative' }}>
        <ScaledStage W={W} H={H}>
          <PresentationStage key={replay} project={project} slides={slides} index={i} portrait={portrait} />
        </ScaledStage>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Pilih slide" className={`${inputCls} !w-auto min-w-0 flex-1`} value={i} onChange={(e) => setIndex(+e.target.value)}>
          {slides.map((s, k) => <option key={s.id} value={k}>{k + 1}. {s.title}</option>)}
        </select>
        <Btn small onClick={() => setReplay((r) => r + 1)} aria-label="Putar ulang reveal"><RotateCcw size={15} /></Btn>
        <Btn small variant={portrait ? 'ghost' : 'sky'} onClick={() => setPortrait(false)} aria-label="Tampilan laptop"><Monitor size={15} /></Btn>
        <Btn small variant={portrait ? 'sky' : 'ghost'} onClick={() => setPortrait(true)} aria-label="Tampilan mobile"><Smartphone size={15} /></Btn>
      </div>
    </div>
  )
}

export function PreviewPanel({ index, setIndex, onPresent, onImported }: { index: number; setIndex: (i: number) => void; onPresent: (i: number) => void; onImported: () => void }) {
  const { project } = useProject()
  const slides = useMemo(() => buildSlides(project), [project])
  const [renderIdx, setRenderIdx] = useState(0)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const hidden = useRef<HTMLDivElement>(null)
  const fileIn = useRef<HTMLInputElement>(null)
  const { W, H } = stageSize(false)

  const renderFrame = async (k: number) => {
    flushSync(() => setRenderIdx(k))
    await new Promise((r) => setTimeout(r, 160))
    const node = hidden.current
    if (!node) throw new Error('Render gagal')
    await waitImages(node)
    return nodeToPng(node, W, H)
  }
  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label); setMsg('')
    try { await fn(); setMsg('Selesai.') } catch (e) { setMsg(`Gagal: ${e instanceof Error ? e.message : String(e)}`) } finally { setBusy('') }
  }
  const one = () => run('Merender slide…', async () => {
    const url = await renderFrame(index)
    const a = await (await fetch(url)).blob()
    download(a, `${slug(project.title)}-${String(index + 1).padStart(2, '0')}.png`)
  })
  const all = () => run('Merender semua slide…', async () => {
    const frames: { name: string; dataUrl: string }[] = []
    for (let k = 0; k < slides.length; k++) {
      setBusy(`Merender ${k + 1}/${slides.length}…`)
      frames.push({ name: `${String(k + 1).padStart(2, '0')}-${slug(slides[k].title)}.png`, dataUrl: await renderFrame(k) })
    }
    download(await zipFrames(frames), `${slug(project.title)}-slides.zip`)
  })
  const bundle = () => run('Membuat paket proyek…', async () => download(await exportBundle(project), `${slug(project.title)}.wrapped.zip`))
  const imp = (f: File) => run('Mengimpor…', async () => { const p = await importBundle(f); await putProject(p); onImported() })

  return (
    <div className="grid gap-5">
      <Card title="Preview" right={<Btn variant="primary" onClick={() => onPresent(index)}><Play size={16} />Presentasikan dari sini</Btn>}>
        <PreviewPane index={index} setIndex={setIndex} />
      </Card>
      <Card title="Ekspor & cadangan">
        <div className="flex flex-wrap gap-3">
          <Btn variant="sky" disabled={!!busy} onClick={one}><Download size={16} />PNG slide ini</Btn>
          <Btn variant="sky" disabled={!!busy} onClick={all}><FileArchive size={16} />Semua slide (ZIP PNG)</Btn>
          <Btn variant="green" disabled={!!busy} onClick={bundle}><FileArchive size={16} />Paket proyek + aset (ZIP)</Btn>
          <input ref={fileIn} hidden type="file" accept=".zip" onChange={(e) => { const f = e.target.files?.[0]; if (f) void imp(f); e.target.value = '' }} />
          <Btn disabled={!!busy} onClick={() => fileIn.current?.click()}><Upload size={16} />Impor paket</Btn>
        </div>
        <p className="mt-3 text-sm" role="status">{busy || msg}</p>
        <p className="mt-1 text-xs text-iw-night/60">PNG diekspor 1600×900 dari tampilan laptop. Impor membuat salinan baru di Library, data yang ada tidak ditimpa.</p>
      </Card>
      <div aria-hidden style={{ position: 'fixed', left: -20000, top: 0, width: W, height: H, pointerEvents: 'none' }}>
        <div ref={hidden} style={{ width: W, height: H }}>
          <PresentationStage project={project} slides={slides} index={renderIdx} portrait={false} still />
        </div>
      </div>
    </div>
  )
}
