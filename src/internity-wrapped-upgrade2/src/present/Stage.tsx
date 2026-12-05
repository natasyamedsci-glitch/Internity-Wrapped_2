import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence } from 'framer-motion'
import type { Project } from '../types'
import type { SlideModel } from './buildSlides'
import { ToyRoomEnvironment } from './Environment'
import { Reveal } from './Reveal'
import { SlideView } from './slides'
import { StillCtx } from './kit'
import { PhasedReveal } from './PhasedReveal'

export const stageSize = (portrait: boolean) => (portrait ? { W: 900, H: 1600 } : { W: 1600, H: 900 })

export function usePortrait(): boolean {
  const get = () => typeof window !== 'undefined' && window.innerWidth / window.innerHeight < 0.95
  const [p, setP] = useState(get)
  useEffect(() => {
    const on = () => setP(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return p
}

/** Skala panggung desain tetap (1600×900 / 900×1600) agar muat di kontainer induk. */
export function ScaledStage({ W, H, children }: { W: number; H: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setS(Math.min(el.clientWidth / W, el.clientHeight / H) || 1)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [W, H])
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: '50%', top: '50%', width: W, height: H, transform: `translate(-50%,-50%) scale(${s})`, transformOrigin: 'center' }}>{children}</div>
    </div>
  )
}

interface StageProps { project: Project; slides: SlideModel[]; index: number; portrait: boolean; still?: boolean }

export function PresentationStage({ project, slides, index, portrait, still = false }: StageProps) {
  const { W, H } = stageSize(portrait)
  const slide = slides[Math.min(index, slides.length - 1)]
  const phased = slide.kind === 'category' && (slide.reveal === 'title_card' || slide.reveal === 'spotlight')
  return (
    <StillCtx.Provider value={still}>
      <div className="iw-stage" style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#17264F' }}>
        <ToyRoomEnvironment portrait={portrait} mood={slide.mood} index={index} />
        {still ? (
          <SlideView slide={slide} project={project} portrait={portrait} />
        ) : (
          <AnimatePresence mode="wait">
            <Reveal key={`${slide.id}-${portrait}`} kind={slide.reveal}>
              {phased ? <PhasedReveal slide={slide} project={project} portrait={portrait} /> : <SlideView slide={slide} project={project} portrait={portrait} />}
            </Reveal>
          </AnimatePresence>
        )}
      </div>
    </StillCtx.Provider>
  )
}
