import { useContext } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { StillCtx } from './kit'

const COL = ['#F28C62', '#78BCEB', '#F6B45F', '#239B68', '#EFA6A3', '#FFF2DC']

export function ConfettiBurst({ delay = 0, count = 46 }: { delay?: number; count?: number }) {
  const reduce = useReducedMotion()
  const still = useContext(StillCtx)
  if (reduce || still) return null
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 7 }}>
      {Array.from({ length: count }, (_, i) => {
        const a = i * 2.399963
        const d = 260 + ((i * 97) % 520)
        const x = Math.cos(a) * d
        const y = Math.sin(a) * d * 0.8 - 140
        const w = 10 + (i % 4) * 4
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x, y: [0, y, y + 460], opacity: [1, 1, 0], rotate: (i % 2 ? 1 : -1) * 540 }}
            transition={{ duration: 2.3 + (i % 5) * 0.15, delay: delay + (i % 6) * 0.02, ease: 'easeOut' }}
            style={{ position: 'absolute', left: '50%', top: '52%', width: w, height: w * 0.45, background: COL[i % COL.length], borderRadius: 2 }}
          />
        )
      })}
    </div>
  )
}
