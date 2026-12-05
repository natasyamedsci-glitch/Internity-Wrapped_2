import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ImagePlus } from 'lucide-react'
import { clamp } from '../lib/ids'
import { saveImageBlob } from '../lib/assets'
import { Btn } from './ui'

function place(iw: number, ih: number, cw: number, ch: number, zoom: number, ox: number, oy: number) {
  const base = Math.max(cw / iw, ch / ih) * zoom
  const dw = iw * base
  const dh = ih * base
  const mx = (dw - cw) / 2
  const my = (dh - ch) / 2
  const x = clamp(ox, -mx, mx)
  const y = clamp(oy, -my, my)
  return { dw, dh, dx: (cw - dw) / 2 + x, dy: (ch - dh) / 2 + y, x, y }
}

export function Cropper({ file, aspect, onCancel, onDone }: { file: File; aspect: number; onCancel: () => void; onDone: (b: Blob) => void }) {
  const CW = aspect >= 1 ? 460 : Math.round(360 * aspect)
  const CH = Math.round(CW / aspect)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [zoom, setZoom] = useState(1)
  const [off, setOff] = useState({ x: 0, y: 0 })
  const cv = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)

  useEffect(() => {
    const url = URL.createObjectURL(file)
    const im = new Image()
    im.onload = () => setImg(im)
    im.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  useEffect(() => {
    if (!img || !cv.current) return
    const c = cv.current.getContext('2d')
    if (!c) return
    const p = place(img.width, img.height, CW, CH, zoom, off.x, off.y)
    c.clearRect(0, 0, CW, CH)
    c.drawImage(img, p.dx, p.dy, p.dw, p.dh)
  }, [img, zoom, off, CW, CH])

  const save = () => {
    if (!img) return
    const outW = aspect >= 1 ? 1280 : 900
    const k = outW / CW
    const out = document.createElement('canvas')
    out.width = outW
    out.height = Math.round(CH * k)
    const c = out.getContext('2d')
    if (!c) return
    const p = place(img.width, img.height, CW, CH, zoom, off.x, off.y)
    c.drawImage(img, p.dx * k, p.dy * k, p.dw * k, p.dh * k)
    out.toBlob((b) => b && onDone(b), 'image/webp', 0.88)
  }

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-iw-night/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Crop foto">
      <div className="iw-paper-card w-full max-w-[540px] rounded-3xl p-5">
        <h3 className="mb-3 font-display text-xl font-bold">Atur potongan foto</h3>
        <div className="mx-auto overflow-hidden rounded-2xl border-4 border-iw-wood bg-iw-night/10" style={{ width: CW, maxWidth: '100%' }}>
          <canvas
            ref={cv} width={CW} height={CH} className="block h-auto w-full cursor-grab touch-none active:cursor-grabbing"
            onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, ox: off.x, oy: off.y } }}
            onPointerMove={(e) => {
              const d = drag.current
              if (!d || !img) return
              const r = (e.target as HTMLElement).getBoundingClientRect()
              const sc = CW / r.width
              const p = place(img.width, img.height, CW, CH, zoom, d.ox + (e.clientX - d.x) * sc, d.oy + (e.clientY - d.y) * sc)
              setOff({ x: p.x, y: p.y })
            }}
            onPointerUp={() => { drag.current = null }}
          />
        </div>
        <label className="mt-4 flex items-center gap-3 text-sm font-semibold">
          Zoom
          <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => setZoom(+e.target.value)} className="flex-1 accent-[#F28C62]" />
        </label>
        <p className="mt-1 text-xs text-iw-night/60">Geser foto untuk menentukan bagian yang tampil.</p>
        <div className="mt-4 flex justify-end gap-2">
          <Btn onClick={onCancel}>Batal</Btn>
          <Btn variant="primary" onClick={save} disabled={!img}>Simpan foto</Btn>
        </div>
      </div>
    </div>
  )
}

/** Tombol unggah → crop → simpan sebagai aset terpisah di IndexedDB. Mengembalikan id aset. */
export function PhotoButton({ aspect = 1, onSaved, children, variant = 'ghost' }: { aspect?: number; onSaved: (assetId: string) => void; children?: ReactNode; variant?: 'ghost' | 'primary' | 'sky' }) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  return (
    <>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(f); e.target.value = '' }} />
      <Btn variant={variant} small onClick={() => input.current?.click()}><ImagePlus size={16} />{children ?? 'Unggah foto'}</Btn>
      {file && (
        <Cropper
          file={file} aspect={aspect} onCancel={() => setFile(null)}
          onDone={async (blob) => { const id = await saveImageBlob(blob); setFile(null); onSaved(id) }}
        />
      )}
    </>
  )
}
