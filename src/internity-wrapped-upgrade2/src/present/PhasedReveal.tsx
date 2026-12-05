import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Category, Profile, Project } from '../types'
import type { SlideModel } from './buildSlides'
import { clamp, hash } from '../lib/ids'
import { Avatar, Chip, Nameplate, Star, Sticker, ToyFrame, WarmSpotlight, pick } from './kit'
import { ConfettiBurst } from './Confetti'
import { RevealCtl } from './ctl'
import { SlideView } from './slides'

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number]
const fill = { position: 'absolute', inset: 0 } as const

/** Kandidat undian: pemenang = entri pertama. Hanya untuk ranking & pemenang tunggal. */
function buildCandidates(project: Project, cat: Category): { list: Profile[]; winner: number } | null {
  const pm = new Map(project.profiles.map((p) => [p.id, p]))
  const ranked = cat.entries.map((e) => pm.get(e.profileId)).filter((x): x is Profile => !!x)
  const winner = ranked[0]
  if (!winner) return null
  let pool: Profile[]
  if (cat.type === 'ranking') pool = ranked
  else if (cat.type === 'single_winner') pool = project.profiles
  else return null
  const seen = new Set<string>([winner.id])
  const others = pool
    .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
    .sort((a, b) => hash(cat.id + a.id) - hash(cat.id + b.id))
    .slice(0, 15)
  const list = [...others, winner].sort((a, b) => hash(cat.id + 'x' + a.id) - hash(cat.id + 'x' + b.id))
  if (list.length < 2) return null
  return { list, winner: list.findIndex((p) => p.id === winner.id) }
}

const SUB: Record<Category['type'], string> = {
  ranking: 'Siapa ya yang terpilih?', single_winner: 'Siapa ya yang terpilih?', team: 'Tim mana ya…?',
  statistic: 'Berapa ya angkanya…?', quote: 'Apa kata mereka…?', photo_collage: 'Kenangan apa saja…?', custom: '',
}

function TitleCard({ cat, portrait }: { cat: Category; portrait: boolean }) {
  const size = pick(cat.title.length, [[10, 140], [18, 108], [28, 80]], 60) * (portrait ? 0.75 : 1)
  const sub = SUB[cat.type]
  return (
    <div style={{ ...fill, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40, padding: '0 70px', textAlign: 'center' }}>
      <WarmSpotlight size={1600} opacity={0.5} />
      <Star size={90} style={{ top: '20%', left: '14%' }} />
      <Star size={60} color="#78BCEB" style={{ bottom: '24%', right: '16%' }} />
      <Star size={44} color="#EFA6A3" style={{ top: '26%', right: '20%' }} />
      <motion.div initial={{ scale: 0.2, rotate: -14, opacity: 0 }} animate={{ scale: 1, rotate: [-14, 4, -2, 0], opacity: 1 }} transition={{ scale: { type: 'spring', stiffness: 140, damping: 11 }, rotate: { duration: 0.9, times: [0, 0.5, 0.8, 1] }, opacity: { duration: 0.3 } }}>
        <Nameplate size={size}>{cat.title}</Nameplate>
      </motion.div>
      {sub && (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, type: 'spring', stiffness: 120, damping: 14 }}>
          <Chip size={portrait ? 34 : 40}>{sub}</Chip>
        </motion.div>
      )}
    </div>
  )
}

function DrawStage({ list, winner, portrait, title, onDone }: { list: Profile[]; winner: number; portrait: boolean; title: string; onDone: () => void }) {
  const W = portrait ? 900 : 1600
  const H = portrait ? 1600 : 900
  const n = list.length
  const [cur, setCur] = useState(0)
  const [locked, setLocked] = useState(false)
  const cx = W / 2
  const cy = portrait ? H * 0.5 : H * 0.52
  const rx = portrait ? 330 : 560
  const ry = portrait ? 520 : 290
  const size = (n <= 8 ? 150 : n <= 12 ? 122 : 100) * (portrait ? 0.82 : 1)
  const pos = list.map((_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }
  })

  useEffect(() => {
    const laps = Math.max(2, Math.ceil(24 / n))
    const total = laps * n + winner
    let k = 0
    let t: ReturnType<typeof setTimeout>
    const step = () => {
      setCur(k % n)
      if (k >= total) { setLocked(true); t = setTimeout(onDone, 1500); return }
      const d = 55 + 480 * Math.pow(k / total, 3)
      k++
      t = setTimeout(step, d)
    }
    t = setTimeout(step, 500)
    return () => clearTimeout(t)
  }, [n, winner, onDone])

  const p = pos[cur]
  const sx = cx
  const sy = -40
  const dx = p.x - sx
  const dy = p.y - sy
  const dist = Math.hypot(dx, dy)
  const ang = (Math.atan2(-dx, dy) * 180) / Math.PI
  const bw = size * 2.4

  return (
    <div style={fill}>
      <div style={{ ...fill, background: 'radial-gradient(ellipse at 50% 50%, rgba(9,18,51,.35), rgba(9,18,51,.82))' }} />
      <div style={{ position: 'absolute', left: sx - bw / 2, top: sy, width: bw, height: dist + size * 0.4, transformOrigin: '50% 0', transform: `rotate(${ang}deg)`, transition: 'transform 90ms linear', background: 'linear-gradient(180deg, rgba(255,236,170,0), rgba(255,236,170,.5) 35%, rgba(255,236,170,.9))', clipPath: 'polygon(47% 0, 53% 0, 100% 100%, 0 100%)', mixBlendMode: 'screen', filter: 'blur(2px)' }} />
      <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
        <Sticker size={portrait ? 36 : 46} tilt={-2} color="#F28C62">{title}</Sticker>
      </div>
      {list.map((pr, i) => {
        const hi = i === cur
        return (
          <motion.div key={pr.id} initial={false} animate={{ scale: hi ? 1.3 : 0.9, opacity: hi ? 1 : 0.5 }} transition={{ duration: 0.12 }} style={{ position: 'absolute', left: pos[i].x - size / 2, top: pos[i].y - size / 2, width: size, height: size, zIndex: hi ? 3 : 1 }}>
            <ToyFrame w={size} h={size} radius={size / 2} pad={size * 0.06} accent={hi ? '#F6B45F' : '#78BCEB'}><Avatar fill profile={pr} radius="0" /></ToyFrame>
            {hi && (
              <div style={{ position: 'absolute', top: size + 10, left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
                <Chip size={clamp(size * 0.22, 20, 32)}>{pr.name}</Chip>
              </div>
            )}
            {hi && locked && <motion.div initial={{ scale: 1, opacity: 0.9 }} animate={{ scale: 1.8, opacity: 0 }} transition={{ duration: 0.9, repeat: 1 }} style={{ position: 'absolute', inset: -6, borderRadius: '50%', border: '8px solid #F6B45F' }} />}
          </motion.div>
        )
      })}
    </div>
  )
}

export function PhasedReveal({ slide, project, portrait }: { slide: SlideModel; project: Project; portrait: boolean }) {
  const cat = slide.category as Category
  const reduce = useReducedMotion()
  const ctl = useContext(RevealCtl)
  const draw = useMemo(() => (slide.reveal === 'spotlight' ? buildCandidates(project, cat) : null), [slide.reveal, project, cat])
  const [phase, setPhase] = useState<'title' | 'draw' | 'result'>(reduce ? 'result' : 'title')
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const toResult = useCallback(() => setPhase('result'), [])

  useEffect(() => {
    if (phase !== 'title') return
    const t = setTimeout(() => setPhase(draw ? 'draw' : 'result'), 2400)
    return () => clearTimeout(t)
  }, [phase, draw])

  // Tombol "berikutnya" saat animasi berjalan = lewati ke hasil, bukan pindah slide.
  useEffect(() => {
    if (!ctl) return
    const skip = () => { if (phaseRef.current === 'result') return false; setPhase('result'); return true }
    ctl.current = skip
    return () => { if (ctl.current === skip) ctl.current = null }
  }, [ctl])

  return (
    <div style={fill}>
      <AnimatePresence mode="wait">
        {phase === 'title' && (
          <motion.div key="t" style={fill} exit={{ opacity: 0, scale: 1.08 }} transition={{ duration: 0.35 }}>
            <TitleCard cat={cat} portrait={portrait} />
          </motion.div>
        )}
        {phase === 'draw' && draw && (
          <motion.div key="d" style={fill} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <DrawStage list={draw.list} winner={draw.winner} portrait={portrait} title={cat.title} onDone={toResult} />
          </motion.div>
        )}
        {phase === 'result' && (
          <motion.div key="r" style={fill} initial={reduce ? false : { clipPath: 'circle(0% at 50% 50%)' }} animate={{ clipPath: 'circle(150% at 50% 50%)' }} transition={{ duration: 0.9, ease: EASE }}>
            <SlideView slide={slide} project={project} portrait={portrait} />
            {draw && <ConfettiBurst delay={0.25} />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
