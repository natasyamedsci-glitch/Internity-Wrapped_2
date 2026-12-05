import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize, Minimize, Pause, Play, X } from 'lucide-react'
import type { Project } from '../types'
import { buildSlides } from './buildSlides'
import { PresentationStage, ScaledStage, stageSize, usePortrait } from './Stage'
import { MusicDock } from './MusicDock'
import { RevealCtl } from './ctl'
import { clamp } from '../lib/ids'

export function PresentationMode({ project, startIndex = 0, onExit }: { project: Project; startIndex?: number; onExit: () => void }) {
  const slides = useMemo(() => buildSlides(project), [project])
  const portrait = usePortrait()
  const { W, H } = stageSize(portrait)
  const sec = project.autoAdvanceSec
  const [i, setI] = useState(clamp(startIndex, 0, slides.length - 1))
  const [playing, setPlaying] = useState(sec > 0)
  const [elapsed, setElapsed] = useState(0)
  const [ui, setUi] = useState(true)
  const [full, setFull] = useState(false)
  const skipRef = useRef<(() => boolean) | null>(null)
  const hideT = useRef<ReturnType<typeof setTimeout>>(undefined)
  const down = useRef<{ x: number; y: number } | null>(null)

  const go = useCallback((n: number) => { setI((c) => clamp(typeof n === 'number' ? n : c, 0, slides.length - 1)); setElapsed(0) }, [slides.length])
  const next = useCallback(() => { if (skipRef.current?.()) { setElapsed(0); return } setI((c) => clamp(c + 1, 0, slides.length - 1)); setElapsed(0) }, [slides.length])
  const prev = useCallback(() => { setI((c) => clamp(c - 1, 0, slides.length - 1)); setElapsed(0) }, [slides.length])

  const wake = useCallback(() => {
    setUi(true)
    clearTimeout(hideT.current)
    hideT.current = setTimeout(() => setUi(false), 3500)
  }, [])
  useEffect(() => { wake(); return () => clearTimeout(hideT.current) }, [wake])

  useEffect(() => {
    if (!playing || sec <= 0) return
    const t = setInterval(() => setElapsed((e) => e + 0.1), 100)
    return () => clearInterval(t)
  }, [playing, sec])
  useEffect(() => {
    if (sec > 0 && elapsed >= sec) {
      if (i >= slides.length - 1) setPlaying(false)
      else next()
    }
  }, [elapsed, sec, i, slides.length, next])

  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen?.()
  }, [])
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next() }
      else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev() }
      else if (e.key === 'Escape') onExit()
      else if (e.key === 'p' || e.key === 'k') setPlaying((v) => !v)
      else if (e.key === 'f') toggleFull()
      wake()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, onExit, toggleFull, wake])

  useEffect(() => () => { if (document.fullscreenElement) void document.exitFullscreen() }, [])

  const btn = 'iw-btn grid h-12 w-12 place-items-center rounded-full bg-iw-cream text-iw-night shadow-[0_4px_0_#C99A63,0_10px_20px_rgba(0,0,0,.35)] hover:bg-white focus-visible:outline-iw-amber'
  const total = slides.length
  const frac = total > 1 ? (i + (sec > 0 && playing ? Math.min(elapsed / sec, 1) : 0)) / (total - 1) : 1

  return (
    <div
      className="fixed inset-0 z-50 select-none overflow-hidden bg-[#0B1230]"
      onPointerMove={wake}
      onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY }; wake() }}
      onPointerUp={(e) => {
        const d = down.current
        down.current = null
        if (!d || (e.target as HTMLElement).closest('[data-controls]')) return
        const dx = e.clientX - d.x
        if (Math.abs(dx) > 60 && Math.abs(e.clientY - d.y) < 80) (dx < 0 ? next : prev)()
      }}
      style={{ touchAction: 'pan-y' }}
    >
      <RevealCtl.Provider value={skipRef}>
        <ScaledStage W={W} H={H}>
          <PresentationStage project={project} slides={slides} index={i} portrait={portrait} />
        </ScaledStage>
      </RevealCtl.Provider>

      <MusicDock project={project} />

      <div data-controls onFocus={wake} className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-4 pt-10 transition-opacity duration-500" style={{ opacity: ui ? 1 : 0, paddingBottom: 'max(16px, env(safe-area-inset-bottom))', background: 'linear-gradient(0deg, rgba(10,18,50,.7), transparent)', pointerEvents: ui ? 'auto' : 'none' }}>
        <div className="flex w-full max-w-xl items-center gap-3" aria-label="Posisi presentasi">
          <span className="font-display text-sm font-semibold text-iw-cream/90 tabular-nums">{i + 1}/{total}</span>
          <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={i + 1}>
            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-iw-amber to-iw-sunset transition-[width] duration-200" style={{ width: `${frac * 100}%` }} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className={btn} onClick={prev} disabled={i === 0} aria-label="Slide sebelumnya"><ChevronLeft /></button>
          <button className={`${btn} !h-14 !w-14 !bg-iw-sunset !text-white`} onClick={() => setPlaying((v) => !v)} aria-label={playing ? 'Jeda' : 'Lanjutkan'} title={sec > 0 ? (playing ? 'Jeda' : 'Lanjutkan') : 'Auto-advance mati (atur di Overview)'}>
            {playing ? <Pause /> : <Play />}
          </button>
          <button className={btn} onClick={next} disabled={i === total - 1} aria-label="Slide berikutnya"><ChevronRight /></button>
          <span className="mx-1 h-8 w-px bg-white/30" />
          <button className={btn} onClick={toggleFull} aria-label="Layar penuh">{full ? <Minimize /> : <Maximize />}</button>
          <button className={btn} onClick={onExit} aria-label="Keluar presentasi"><X /></button>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">Slide {i + 1} dari {total}: {slides[i]?.title}</span>
      <button className="sr-only" onClick={() => go(0)}>Ke slide pertama</button>
    </div>
  )
}
