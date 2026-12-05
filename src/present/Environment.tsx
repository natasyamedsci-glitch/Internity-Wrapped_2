import { useId } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { FD } from '../lib/theme'

const T = { duration: 1.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }

function Layer({ x, children }: { x: number; children: ReactNode }) {
  return <motion.g initial={false} animate={{ x }} transition={T}>{children}</motion.g>
}

function Block({ x, y, s, c, t, r = 0 }: { x: number; y: number; s: number; c: string; t: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r} ${s / 2} ${s / 2})`}>
      <rect width={s} height={s} rx={s * 0.14} fill={c} />
      <rect width={s} height={s * 0.2} rx={s * 0.1} fill="#fff" opacity=".28" />
      <rect y={s * 0.86} width={s} height={s * 0.14} rx={s * 0.07} fill="#000" opacity=".16" />
      <text x={s / 2} y={s * 0.67} textAnchor="middle" fontSize={s * 0.5} fontWeight={700} fontFamily={FD} fill="#FFF8EC">{t}</text>
    </g>
  )
}

function Shelf({ x, y, w, children }: { x: number; y: number; w: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {children}
      <rect x={-14} y={0} width={w + 28} height={20} rx={7} fill="#A86A48" />
      <rect x={-14} y={15} width={w + 28} height={7} rx={3} fill="#6F4430" />
      <path d={`M20 22 v34 l26 -34z M${w - 20} 22 v34 l-26 -34z`} fill="#7A4B33" />
    </g>
  )
}

interface Props { portrait: boolean; mood: 'golden' | 'night'; index: number }

export function ToyRoomEnvironment({ portrait, mood, index }: Props) {
  const uid = useId().replace(/:/g, '')
  const g = (n: string) => `${uid}${n}`
  const u = (n: string) => `url(#${uid}${n})`
  const reduce = useReducedMotion()
  const k = reduce ? 0 : 1
  const W = portrait ? 900 : 1600
  const H = portrait ? 1600 : 900
  const fy = portrait ? 1190 : 680
  const win = portrait ? { x: 195, y: 140, w: 510, h: 540 } : { x: 560, y: 70, w: 480, h: 400 }
  const pan = Math.sin(index * 1.35)
  const far = pan * 45 * k
  const mid = pan * 100 * k
  const near = pan * 120 * k
  const night = mood === 'night'
  const nb = portrait ? 9 : 16
  const bunting = Array.from({ length: nb }, (_, i) => {
    const x = (i / (nb - 1)) * (W + 120) - 60
    const y = 26 + 40 * Math.sin((Math.PI * (x + 60)) / (W + 120))
    return { x, y, c: ['#F28C62', '#78BCEB', '#F6B45F', '#239B68', '#EFA6A3'][i % 5] }
  })
  const shelfL = portrait ? { x: 50, y: 880, w: 300 } : { x: 90, y: 330, w: 340 }
  const shelfR = portrait ? { x: 560, y: 760, w: 290 } : { x: 1190, y: 270, w: 320 }
  const curtainH = win.h + 100

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }} aria-hidden>
      <defs>
        <linearGradient id={g('wall')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9DB9E0" /><stop offset=".55" stopColor="#C9B6C6" /><stop offset="1" stopColor="#E9BC9C" /></linearGradient>
        <linearGradient id={g('floor')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B77A55" /><stop offset="1" stopColor="#7C4B36" /></linearGradient>
        <linearGradient id={g('sky')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5877C0" /><stop offset=".45" stopColor="#E88E8B" /><stop offset=".8" stopColor="#F6B45F" /><stop offset="1" stopColor="#FFD79A" /></linearGradient>
        <radialGradient id={g('sun')}><stop offset="0" stopColor="#FFF0C2" stopOpacity=".95" /><stop offset=".4" stopColor="#FFD08A" stopOpacity=".55" /><stop offset="1" stopColor="#FFD08A" stopOpacity="0" /></radialGradient>
        <linearGradient id={g('ray')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFD28A" stopOpacity=".6" /><stop offset=".6" stopColor="#FFC27A" stopOpacity=".18" /><stop offset="1" stopColor="#FFC27A" stopOpacity=".34" /></linearGradient>
        <linearGradient id={g('curtain')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1B7C52" /><stop offset=".3" stopColor="#2FB07C" /><stop offset=".55" stopColor="#1E8A5C" /><stop offset=".8" stopColor="#2FB07C" /><stop offset="1" stopColor="#17724B" /></linearGradient>
        <radialGradient id={g('vig')} cx=".5" cy=".5" r=".75"><stop offset=".55" stopColor="#17264F" stopOpacity="0" /><stop offset="1" stopColor="#17264F" stopOpacity=".5" /></radialGradient>
        <radialGradient id={g('glow')} cx=".5" cy=".5" r=".6"><stop offset="0" stopColor="#5BB0FF" stopOpacity=".9" /><stop offset="1" stopColor="#5BB0FF" stopOpacity="0" /></radialGradient>
        <radialGradient id={g('lamp')}><stop offset="0" stopColor="#FFE2A0" stopOpacity=".9" /><stop offset="1" stopColor="#FFE2A0" stopOpacity="0" /></radialGradient>
        <pattern id={g('stars')} width="110" height="110" patternUnits="userSpaceOnUse"><path d="M55 38l3.6 9 9 3.6-9 3.6L55 63l-3.6-8.8-9-3.6 9-3.6z" fill="#FFF2DC" opacity=".4" /><circle cx="12" cy="92" r="3" fill="#FFF2DC" opacity=".3" /></pattern>
        <pattern id={g('dots')} width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3" fill="#fff" opacity=".35" /><circle cx="17" cy="17" r="3" fill="#fff" opacity=".35" /></pattern>
      </defs>

      {/* FAR: dinding, wainscot, lantai, jendela */}
      <Layer x={far}>
        <rect x={-300} y={0} width={W + 600} height={fy} fill={u('wall')} />
        <rect x={-300} y={0} width={W + 600} height={fy} fill={u('stars')} />
        <rect x={-300} y={fy - 140} width={W + 600} height={140} fill="#F8E7CD" />
        {Array.from({ length: Math.ceil((W + 600) / 130) }, (_, i) => <rect key={i} x={-300 + i * 130 + 14} y={fy - 118} width={102} height={96} rx={8} fill="none" stroke="#E2CBA6" strokeWidth={4} />)}
        <rect x={-300} y={fy - 152} width={W + 600} height={16} fill="#FFF8EC" /><rect x={-300} y={fy - 138} width={W + 600} height={5} fill="#D8BE94" />
        <rect x={-300} y={fy} width={W + 600} height={H - fy + 40} fill={u('floor')} />
        {Array.from({ length: 31 }, (_, i) => <line key={i} x1={W / 2 + (i - 15) * 80} y1={fy} x2={W / 2 + (i - 15) * 230} y2={H + 40} stroke="#4B2A1B" strokeOpacity=".32" strokeWidth={3} />)}
        {[0.18, 0.42, 0.72].map((f) => <line key={f} x1={-300} x2={W + 300} y1={fy + (H - fy) * f} y2={fy + (H - fy) * f} stroke="#4B2A1B" strokeOpacity=".2" strokeWidth={3} />)}
        <rect x={-300} y={fy} width={W + 600} height={10} fill="#5E3626" opacity=".55" />

        <g transform={`translate(${win.x} ${win.y})`}>
          <rect x={-22} y={-22} width={win.w + 44} height={win.h + 44} rx={24} fill="#FFF2DC" />
          <rect x={-22} y={-22} width={win.w + 44} height={win.h + 44} rx={24} fill="none" stroke="#DCC39A" strokeWidth={4} />
          <rect width={win.w} height={win.h} rx={8} fill={u('sky')} />
          <circle cx={win.w * 0.66} cy={win.h * 0.72} r={150} fill={u('sun')} />
          <circle cx={win.w * 0.66} cy={win.h * 0.72} r={42} fill="#FFF0C2" />
          <g fill="#FFC2A1" opacity=".9"><ellipse cx={win.w * 0.24} cy={win.h * 0.4} rx={96} ry={15} /><ellipse cx={win.w * 0.38} cy={win.h * 0.36} rx={58} ry={12} /><ellipse cx={win.w * 0.74} cy={win.h * 0.5} rx={104} ry={14} /></g>
          <path d={`M0 ${win.h * 0.84} Q ${win.w * 0.22} ${win.h * 0.7} ${win.w * 0.42} ${win.h * 0.82} T ${win.w} ${win.h * 0.8} V ${win.h} H0Z`} fill="#8B4A55" opacity=".85" />
          <g fill="#6E3B47"><rect x={win.w * 0.12} y={win.h * 0.66} width={10} height={win.h * 0.2} /><circle cx={win.w * 0.12 + 5} cy={win.h * 0.62} r={34} /><circle cx={win.w * 0.12 + 32} cy={win.h * 0.68} r={24} /><circle cx={win.w * 0.12 - 22} cy={win.h * 0.69} r={22} /></g>
          <rect x={win.w / 2 - 8} width={16} height={win.h} fill="#FFF2DC" />
          <rect y={win.h * 0.36} width={win.w} height={14} fill="#FFF2DC" />
          <rect y={win.h * 0.7} width={win.w} height={14} fill="#FFF2DC" />
          <rect x={-8} y={-8} width={win.w + 16} height={win.h * 0.16} rx={6} fill="#C99A63" />
          {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-8} y={-2 + i * (win.h * 0.032)} width={win.w + 16} height={4} fill="#A87A47" opacity=".7" />)}
          <rect x={-52} y={win.h + 14} width={win.w + 104} height={28} rx={9} fill="#F8E7CD" /><rect x={-52} y={win.h + 36} width={win.w + 104} height={8} rx={4} fill="#CDB287" />
        </g>
      </Layer>

      {/* sinar matahari */}
      <g className="iw-breathe" style={{ mixBlendMode: 'screen' }}>
        <polygon points={`${win.x},${win.y + win.h * 0.25} ${win.x + win.w},${win.y + win.h * 0.25} ${win.x + win.w + (portrait ? 260 : 460)},${H} ${win.x - (portrait ? 260 : 220)},${H}`} fill={u('ray')} />
      </g>

      {/* MID: tirai, rak, poster, bunting */}
      <Layer x={mid}>
        <rect x={win.x - 190} y={win.y - 52} width={win.w + 380} height={14} rx={7} fill="#8E5740" />
        {[win.x - 190, win.x + win.w + 190].map((cx) => <circle key={cx} cx={cx} cy={win.y - 45} r={15} fill="#F6B45F" stroke="#C98524" strokeWidth={3} />)}
        {[{ x: win.x - 130, flip: 1 }, { x: win.x + win.w + 20, flip: -1 }].map(({ x }, i) => (
          <g key={i}>
            <path d={`M${x} ${win.y - 42} h112 l${i ? 6 : -6} ${curtainH} q${i ? -56 : 56} 22 ${i ? -112 : -112} 0 z`} fill={u('curtain')} />
            <path d={`M${x} ${win.y - 42} h112 l${i ? 6 : -6} ${curtainH} q${i ? -56 : 56} 22 ${i ? -112 : -112} 0 z`} fill={u('dots')} />
            {[28, 56, 84].map((o) => <line key={o} x1={x + o} y1={win.y - 30} x2={x + o + (i ? 3 : -3)} y2={win.y + curtainH - 60} stroke="#0E5237" strokeOpacity=".35" strokeWidth={5} strokeLinecap="round" />)}
            <rect x={x - 4} y={win.y + win.h * 0.55} width={120} height={22} rx={11} fill="#F6B45F" /><rect x={x - 4} y={win.y + win.h * 0.55} width={120} height={7} rx={4} fill="#fff" opacity=".35" />
          </g>
        ))}

        <Shelf {...shelfL}>
          {[['#78BCEB', 78], ['#EFA6A3', 100], ['#239B68', 86], ['#F6B45F', 94]].map(([c, h], i) => <g key={i}><rect x={i * 30} y={-(h as number)} width={26} height={h as number} rx={3} fill={c as string} /><rect x={i * 30 + 5} y={-(h as number) + 14} width={16} height={4} fill="#fff" opacity=".6" /></g>)}
          <g transform="translate(150 0)"><path d="M26 -118 q20 28 20 78 v18 h-40 v-18 q0 -50 20 -78z" fill="#FFF2DC" /><path d="M26 -118 q10 14 14 34 h-28 q4 -20 14 -34z" fill="#F28C62" /><circle cx="26" cy="-70" r="10" fill="#78BCEB" stroke="#17264F" strokeWidth="3" /><path d="M6 -40 l-18 26 h24z M46 -40 l18 26 h-24z" fill="#F28C62" /><rect x="14" y="-22" width="24" height="22" rx="4" fill="#F6B45F" /></g>
          <g transform="translate(262 0)"><circle cx="30" cy="-30" r="30" fill="#C98A5A" /><circle cx="8" cy="-60" r="11" fill="#C98A5A" /><circle cx="52" cy="-60" r="11" fill="#C98A5A" /><circle cx="30" cy="-76" r="24" fill="#D69A68" /><circle cx="21" cy="-80" r="3.5" fill="#17264F" /><circle cx="39" cy="-80" r="3.5" fill="#17264F" /><ellipse cx="30" cy="-70" rx="9" ry="7" fill="#F8E7CD" /></g>
        </Shelf>
        <Shelf {...shelfR}>
          <circle cx={60} cy={-80} r={110} fill={u('lamp')} />
          <rect x={52} y={-62} width={16} height={62} fill="#8E5740" /><ellipse cx={60} cy={-2} rx={34} ry={8} fill="#6F4430" />
          <path d="M22 -118 h76 l16 56 h-108z" fill="#F6B45F" /><path d="M22 -118 h76 l6 22 h-88z" fill="#fff" opacity=".35" />
          <g transform="translate(180 0)"><path d="M0 0 l8 -46 h46 l8 46z" fill="#F28C62" /><path d="M31 -46 q-34 -20 -30 -58 q28 4 30 58z M31 -46 q34 -24 32 -64 q-30 10 -32 64z M31 -46 q-6 -34 8 -66 q14 32 -8 66z" fill="#239B68" /></g>
          <g transform="translate(260 0)"><rect x="0" y="-76" width="56" height="70" rx="6" fill="#FFF2DC" stroke="#C99A63" strokeWidth="5" /><rect x="10" y="-66" width="36" height="50" fill="#78BCEB" /><circle cx="28" cy="-46" r="9" fill="#F6B45F" /></g>
        </Shelf>
        {!portrait && (
          <g transform="translate(1290 520) rotate(2)">
            <rect width="170" height="130" rx="8" fill="#FFF2DC" stroke="#C99A63" strokeWidth="6" />
            <rect x="12" y="12" width="146" height="106" fill="#243D78" />
            <circle cx="44" cy="38" r="3" fill="#FFF2DC" /><circle cx="120" cy="30" r="2.5" fill="#FFF2DC" /><circle cx="98" cy="86" r="3" fill="#FFF2DC" />
            <path d="M86 98 q-22 -6 -20 -34 q10 -22 24 -34 q18 14 22 36 q0 24 -26 32z" fill="#F28C62" /><circle cx="90" cy="64" r="9" fill="#FFF2DC" />
          </g>
        )}
        <path d={`M-60 ${bunting[0].y} ${bunting.map((b) => `L${b.x} ${b.y}`).join(' ')}`} stroke="#8E5740" strokeWidth={4} fill="none" />
        {bunting.map((b, i) => <path key={i} d={`M${b.x - 22} ${b.y + 1} L${b.x + 22} ${b.y + 1} L${b.x} ${b.y + 50}z`} fill={b.c} stroke="#FFF8EC" strokeWidth={3} strokeLinejoin="round" />)}
      </Layer>

      {/* karpet */}
      <g>
        <ellipse cx={W / 2} cy={fy + (H - fy) * 0.56} rx={W * 0.4} ry={(H - fy) * 0.34} fill="#D96A52" />
        <ellipse cx={W / 2} cy={fy + (H - fy) * 0.56} rx={W * 0.36} ry={(H - fy) * 0.29} fill="#F5C39A" />
        <ellipse cx={W / 2} cy={fy + (H - fy) * 0.56} rx={W * 0.32} ry={(H - fy) * 0.24} fill="#E8836A" />
        <ellipse cx={W / 2} cy={fy + (H - fy) * 0.56} rx={W * 0.28} ry={(H - fy) * 0.2} fill="none" stroke="#FFF2DC" strokeWidth={4} strokeDasharray="4 16" strokeLinecap="round" />
      </g>

      {/* NEAR: mainan di lantai */}
      <Layer x={near}>
        <g transform={`translate(${portrait ? 30 : 50} ${H - (portrait ? 150 : 130)})`}>
          <Block x={0} y={0} s={96} c="#F28C62" t="I" />
          <Block x={104} y={4} s={90} c="#78BCEB" t="W" r={4} />
          <Block x={42} y={-92} s={88} c="#F6B45F" t="!" r={-8} />
        </g>
        <g transform={`translate(${W - (portrait ? 190 : 230)} ${H - 110})`}>
          <circle cx={50} cy={50} r={56} fill="#78BCEB" />
          <path d="M6 38 q44 -30 88 0 M6 62 q44 30 88 0" stroke="#FFF2DC" strokeWidth={14} fill="none" opacity=".9" />
          <ellipse cx={34} cy={28} rx={14} ry={8} fill="#fff" opacity=".6" />
          <ellipse cx={52} cy={104} rx={60} ry={9} fill="#000" opacity=".22" />
        </g>
        {!portrait && (
          <g transform={`translate(${W - 520} ${H - 96})`}>
            <rect x={0} y={20} width={130} height={40} rx={14} fill="#239B68" /><rect x={28} y={0} width={64} height={34} rx={12} fill="#2FB07C" /><rect x={38} y={8} width={44} height={18} rx={5} fill="#BFE6FF" />
            <circle cx={28} cy={64} r={19} fill="#17264F" /><circle cx={104} cy={64} r={19} fill="#17264F" /><circle cx={28} cy={64} r={8} fill="#F6B45F" /><circle cx={104} cy={64} r={8} fill="#F6B45F" />
          </g>
        )}
      </Layer>

      {/* debu cahaya */}
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} className="iw-mote" cx={(i * 977) % W} cy={80 + ((i * 613) % (fy - 100))} r={2 + (i % 3)} fill="#FFE2A8" style={{ animationDelay: `${-(i % 7) * 1.6}s`, animationDuration: `${9 + (i % 5) * 2}s` }} />
      ))}

      {/* mood malam: layar menyala */}
      <motion.rect initial={false} animate={{ opacity: night ? 0.86 : 0 }} transition={{ duration: 1 }} x={0} y={0} width={W} height={H} fill="#091233" />
      <motion.rect initial={false} animate={{ opacity: night ? 0.7 : 0 }} transition={{ duration: 1.2 }} x={0} y={0} width={W} height={H} fill={u('glow')} style={{ mixBlendMode: 'screen' }} />
      <rect width={W} height={H} fill={u('vig')} />
    </svg>
  )
}
