import { motion, useReducedMotion } from 'framer-motion'
import type { TargetAndTransition } from 'framer-motion'
import type { CSSProperties, ReactNode } from 'react'
import type { RevealId } from '../types'
import { ConfettiBurst } from './Confetti'

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number]
const out: TargetAndTransition = { opacity: 0, transition: { duration: 0.28 } }

const V: Record<RevealId, { initial: TargetAndTransition; animate: TargetAndTransition; exit: TargetAndTransition; style?: CSSProperties }> = {
  slide: { initial: { x: 170, opacity: 0 }, animate: { x: 0, opacity: 1, transition: { duration: 0.75, ease: EASE } }, exit: { x: -170, opacity: 0, transition: { duration: 0.3 } } },
  bounce: { initial: { y: -640, opacity: 0 }, animate: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 170, damping: 9, mass: 1 } }, exit: out },
  card_flip: { initial: { rotateY: -92, opacity: 0, scale: 0.9 }, animate: { rotateY: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 80, damping: 15 } }, exit: { rotateY: 92, opacity: 0, transition: { duration: 0.3 } }, style: { perspective: 2000 } },
  toy_box: { initial: { scale: 0.15, y: 420, opacity: 0, rotate: -8 }, animate: { scale: 1, y: 0, opacity: 1, rotate: 0, transition: { type: 'spring', stiffness: 105, damping: 12, delay: 0.55 } }, exit: out },
  curtain: { initial: { opacity: 0 }, animate: { opacity: 1, transition: { delay: 0.55, duration: 0.5 } }, exit: out },
  iris: { initial: { clipPath: 'circle(0% at 50% 55%)' }, animate: { clipPath: 'circle(150% at 50% 55%)', transition: { duration: 1.15, ease: EASE, delay: 0.2 } }, exit: out },
  spin_zoom: { initial: { scale: 0.05, rotate: -540, opacity: 0 }, animate: { scale: 1, rotate: 0, opacity: 1, transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } }, exit: out },
  rocket: { initial: { y: 1100, opacity: 0, scale: 0.9 }, animate: { y: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 70, damping: 11, mass: 1.1 } }, exit: out },
  confetti: { initial: { scale: 0.5, opacity: 0 }, animate: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 200, damping: 12, delay: 0.3 } }, exit: out },
  // reveal bertahap (judul → isi) ditangani PhasedReveal; di sini cukup memudar
  title_card: { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.4 } }, exit: out },
  spotlight: { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.4 } }, exit: out },
}

function ToyBoxOverlay() {
  return (
    <motion.div initial={{ y: 0, opacity: 1 }} animate={{ y: 340, opacity: 0 }} transition={{ delay: 1.55, duration: 0.7, ease: EASE }} style={{ position: 'absolute', left: '50%', bottom: -10, width: 560, marginLeft: -280, height: 250, zIndex: 5, pointerEvents: 'none' }}>
      <motion.div initial={{ rotate: 0 }} animate={{ rotate: -112 }} transition={{ delay: 0.25, duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }} style={{ position: 'absolute', left: 0, top: 0, width: 560, height: 56, transformOrigin: '0% 100%', borderRadius: '18px 18px 6px 6px', background: 'linear-gradient(180deg,#F8A27E,#F28C62)', boxShadow: 'inset 0 5px 0 rgba(255,255,255,.4), 0 6px 0 rgba(0,0,0,.2)' }} />
      <div style={{ position: 'absolute', left: 14, top: 52, width: 532, height: 198, borderRadius: '6px 6px 26px 26px', background: 'repeating-linear-gradient(90deg,#F6B45F 0 56px,#F28C62 56px 112px)', boxShadow: 'inset 0 6px 0 rgba(255,255,255,.3), inset 0 -12px 0 rgba(0,0,0,.18), 0 24px 40px rgba(0,0,0,.35)' }}>
        <div style={{ margin: '70px auto 0', width: 150, height: 74, borderRadius: 16, background: '#FFF2DC', boxShadow: '0 4px 0 rgba(0,0,0,.2)', display: 'grid', placeItems: 'center' }}>
          <svg width="46" height="46" viewBox="0 0 24 24"><path d="M12 1.5l2.9 6.6 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 8.8l7.1-.7z" fill="#239B68" /></svg>
        </div>
      </div>
    </motion.div>
  )
}

function CurtainOverlay() {
  const panel = (side: 'l' | 'r'): CSSProperties => ({
    position: 'absolute', top: 0, bottom: 0, [side === 'l' ? 'left' : 'right']: 0, width: '52%', zIndex: 6, pointerEvents: 'none',
    background: 'repeating-linear-gradient(90deg,#B93C3C 0 42px,#8F2A2E 42px 70px,#CC4E4B 70px 112px)',
    boxShadow: 'inset 0 -30px 0 rgba(246,180,95,.9), 0 0 60px rgba(0,0,0,.5)',
  })
  const t = { delay: 0.35, duration: 1.25, ease: [0.7, 0, 0.2, 1] as [number, number, number, number] }
  return (
    <>
      <motion.div initial={{ x: 0 }} animate={{ x: '-104%' }} transition={t} style={panel('l')} />
      <motion.div initial={{ x: 0 }} animate={{ x: '104%' }} transition={t} style={panel('r')} />
    </>
  )
}

export function Reveal({ kind, children }: { kind: RevealId; children: ReactNode }) {
  const reduce = useReducedMotion()
  const k: RevealId = reduce ? 'curtain' : kind
  const v = V[k]
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <motion.div initial={v.initial} animate={v.animate} exit={v.exit} style={{ position: 'absolute', inset: 0, ...v.style }}>
        {children}
      </motion.div>
      {!reduce && kind === 'toy_box' && <ToyBoxOverlay />}
      {!reduce && kind === 'curtain' && <CurtainOverlay />}
      {!reduce && kind === 'confetti' && <ConfettiBurst delay={0.45} />}
    </div>
  )
}
