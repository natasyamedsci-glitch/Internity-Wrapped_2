import { createContext, useContext, useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { animate, motion, useReducedMotion } from 'framer-motion'
import type { Profile } from '../types'
import { useAssetUrl } from '../lib/assets'
import { FD, PALETTE } from '../lib/theme'
import { hash } from '../lib/ids'

/** true = render statis (untuk ekspor PNG): tanpa animasi masuk. */
export const StillCtx = createContext(false)

export function In({ children, d = 0, y = 28, style }: { children: ReactNode; d?: number; y?: number; style?: CSSProperties }) {
  const still = useContext(StillCtx)
  const reduce = useReducedMotion()
  if (still) return <div style={style}>{children}</div>
  return (
    <motion.div
      style={style}
      initial={{ opacity: 0, y: reduce ? 0 : y, scale: reduce ? 1 : 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.55 + d, type: 'spring', stiffness: 150, damping: 15 }}
    >
      {children}
    </motion.div>
  )
}

export const pick = (len: number, steps: [number, number][], min: number): number => {
  for (const [max, size] of steps) if (len <= max) return size
  return min
}

export function Avatar({ profile, size, fill, radius = '50%' }: { profile?: Profile; size?: number; fill?: boolean; radius?: string }) {
  const url = useAssetUrl(profile?.photo)
  const w = fill ? '100%' : size
  const base: CSSProperties = { width: w, height: w, borderRadius: radius, display: 'block', flexShrink: 0 }
  if (url) return <img src={url} alt={profile?.name ?? ''} style={{ ...base, objectFit: 'cover' }} />
  const c = PALETTE[hash(profile?.id ?? 'x') % PALETTE.length]
  const initials = (profile?.name ?? '?').trim().split(/\s+/).slice(0, 2).map((s) => s[0]?.toUpperCase()).join('')
  return (
    <div style={{ ...base, background: `radial-gradient(circle at 30% 25%, #ffffff66, transparent 45%), ${c}`, display: 'grid', placeItems: 'center', color: '#fff', fontFamily: FD, fontWeight: 700, fontSize: fill ? 160 : (size ?? 80) * 0.42, textShadow: '0 3px 0 rgba(23,38,79,.25)' }}>
      {initials}
    </div>
  )
}

export function AssetImg({ id, style, alt = '' }: { id?: string; style?: CSSProperties; alt?: string }) {
  const url = useAssetUrl(id)
  if (!url) return <div style={{ ...style, background: 'linear-gradient(135deg,#F8E7CD,#EFA6A3)' }} />
  return <img src={url} alt={alt} style={{ objectFit: 'cover', ...style }} />
}

/** Bingkai plastik mainan: tebal, mengkilap, dengan highlight di tepi atas. */
export function ToyFrame({ children, w, h, accent = '#239B68', tilt = 0, radius = 40, pad = 16 }: { children: ReactNode; w: number; h: number; accent?: string; tilt?: number; radius?: number; pad?: number }) {
  return (
    <div style={{ width: w, height: h, padding: pad, borderRadius: radius, transform: `rotate(${tilt}deg)`, flexShrink: 0, position: 'relative', background: `linear-gradient(145deg, #ffffff88, transparent 35%), ${accent}`, boxShadow: '0 34px 50px -10px rgba(23,38,79,.45), 0 8px 0 rgba(0,0,0,.14), inset 0 5px 0 rgba(255,255,255,.55), inset 0 -10px 0 rgba(0,0,0,.16)' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: Math.max(8, radius - pad * 0.7), overflow: 'hidden', position: 'relative', boxShadow: 'inset 0 4px 12px rgba(0,0,0,.35)', background: '#fff' }}>
        {children}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,.28), transparent 32%)', pointerEvents: 'none' }} />
      </div>
    </div>
  )
}

export function Nameplate({ children, size = 64, tilt = 0, tone = 'wood' }: { children: ReactNode; size?: number; tilt?: number; tone?: 'wood' | 'paper' | 'green' }) {
  const bg = tone === 'wood' ? undefined : tone === 'paper' ? 'linear-gradient(180deg,#FFF8EA,#F8E7CD)' : 'linear-gradient(180deg,#35C48B,#239B68)'
  const color = tone === 'paper' ? '#17264F' : '#FFF2DC'
  const screw: CSSProperties = { position: 'absolute', top: '50%', width: size * 0.13, height: size * 0.13, marginTop: -size * 0.065, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #F7E2B8, #8B6A3E)', boxShadow: 'inset 0 -2px 0 rgba(0,0,0,.35)' }
  return (
    <div className={tone === 'wood' ? 'iw-wood' : undefined} style={{ position: 'relative', display: 'inline-block', padding: `${size * 0.26}px ${size * 0.72}px`, borderRadius: size * 0.34, background: bg, color, fontFamily: FD, fontWeight: 700, fontSize: size, lineHeight: 1.05, textAlign: 'center', transform: `rotate(${tilt}deg)`, textShadow: tone === 'paper' ? 'none' : '0 4px 0 rgba(50,25,12,.55)', boxShadow: 'inset 0 4px 0 rgba(255,255,255,.3), inset 0 -6px 0 rgba(0,0,0,.2), 0 18px 28px rgba(23,38,79,.35)', maxWidth: '100%' }}>
      <span style={{ ...screw, left: size * 0.22 }} />
      <span style={{ ...screw, right: size * 0.22 }} />
      {children}
    </div>
  )
}

/** Stiker die-cut: tepi putih tebal + bayangan. */
export function Sticker({ children, size = 40, tilt = 0, color = '#F28C62', text = '#17264F' }: { children: ReactNode; size?: number; tilt?: number; color?: string; text?: string }) {
  return (
    <span style={{ display: 'inline-block', background: color, color: text, fontFamily: FD, fontWeight: 700, fontSize: size, lineHeight: 1.1, padding: `${size * 0.2}px ${size * 0.6}px`, borderRadius: size, border: `${Math.max(6, size * 0.15)}px solid #FFF8EC`, transform: `rotate(${tilt}deg)`, boxShadow: '0 6px 0 rgba(23,38,79,.22), 0 16px 26px rgba(23,38,79,.28)', maxWidth: '100%' }}>
      {children}
    </span>
  )
}

export function Tape({ w = 120, tilt = -4, style }: { w?: number; tilt?: number; style?: CSSProperties }) {
  return <div style={{ position: 'absolute', width: w, height: w * 0.28, background: 'rgba(246,180,95,.78)', transform: `rotate(${tilt}deg)`, boxShadow: '0 2px 6px rgba(0,0,0,.2)', clipPath: 'polygon(0 8%,4% 0,8% 10%,12% 0,100% 0,96% 50%,100% 100%,10% 100%,6% 88%,3% 100%,0 90%,3% 50%)', ...style }} />
}

export function PaperNote({ children, size = 36, tilt = 0, maxW = 640 }: { children: ReactNode; size?: number; tilt?: number; maxW?: number }) {
  return (
    <div className="iw-paper" style={{ position: 'relative', maxWidth: maxW, padding: `${size * 0.7}px ${size * 0.9}px`, borderRadius: 22, fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: size, lineHeight: 1.35, color: '#17264F', transform: `rotate(${tilt}deg)`, boxShadow: '0 4px 0 rgba(154,96,69,.35), 0 22px 34px rgba(23,38,79,.3)', textAlign: 'left' }}>
      <Tape w={110} tilt={-5} style={{ top: -16, left: '38%' }} />
      {children}
    </div>
  )
}

export function Chip({ children, size = 28 }: { children: ReactNode; size?: number }) {
  return <span className="iw-paper" style={{ display: 'inline-block', padding: `${size * 0.25}px ${size * 0.7}px`, borderRadius: size, fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: size, color: '#17264F', boxShadow: '0 4px 0 rgba(154,96,69,.3), 0 10px 16px rgba(23,38,79,.22)', maxWidth: '100%' }}>{children}</span>
}

export function WarmSpotlight({ size = 1000, x = '50%', y = '50%', color = '#F6B45F', opacity = 0.5 }: { size?: number; x?: string; y?: string; color?: string; opacity?: number }) {
  return <div className="iw-breathe" style={{ position: 'absolute', left: x, top: y, width: size, height: size, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: `radial-gradient(closest-side, ${color}, transparent)`, opacity, mixBlendMode: 'screen', pointerEvents: 'none' }} />
}

export function Star({ size = 40, color = '#F6B45F', style }: { size?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg className="iw-twinkle" width={size} height={size} viewBox="0 0 24 24" style={{ position: 'absolute', filter: 'drop-shadow(0 4px 6px rgba(23,38,79,.35))', ...style }}>
      <path d="M12 1.5l2.9 6.6 7.1.7-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 8.8l7.1-.7z" fill={color} stroke="#FFF8EC" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="iw-paper" style={{ padding: '56px 72px', borderRadius: 36, border: '6px dashed rgba(154,96,69,.45)', fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: 38, color: '#17264F', textAlign: 'center', maxWidth: 820, boxShadow: '0 20px 40px rgba(23,38,79,.3)' }}>
      {text}
    </div>
  )
}

/** Layar konsol mainan hijau (bingkai tablet) dengan cahaya biru dari layar. */
export function ToyScreenFrame({ children, w, h }: { children: ReactNode; w: number; h: number }) {
  const dot: CSSProperties = { width: 10, height: 10, borderRadius: '50%', background: 'rgba(0,0,0,.28)' }
  return (
    <div style={{ position: 'relative', width: w, height: h, padding: '78px 52px 100px', borderRadius: 84, background: 'linear-gradient(160deg,#3BD08F,#239B68 45%,#166B46)', boxShadow: 'inset 0 6px 0 rgba(255,255,255,.4), inset 0 -12px 0 rgba(0,0,0,.2), 0 40px 80px rgba(0,0,0,.55), 0 0 160px rgba(120,188,235,.35)' }}>
      {[-1, 1].map((s) => (
        <div key={s} style={{ position: 'absolute', top: -46, [s < 0 ? 'left' : 'right']: 110, width: 16, height: 70, borderRadius: 8, background: '#166B46', transform: `rotate(${s * 14}deg)` }}>
          <div style={{ position: 'absolute', top: -18, left: -12, width: 40, height: 40, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFD9A0, #F28C62)' }} />
        </div>
      ))}
      <div style={{ position: 'absolute', top: 26, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 10, alignItems: 'center' }}>
        {Array.from({ length: 4 }).map((_, i) => <span key={i} style={dot} />)}
        <span style={{ width: 16, height: 16, borderRadius: '50%', background: '#9DFFC9', boxShadow: '0 0 14px #9DFFC9' }} />
        {Array.from({ length: 4 }).map((_, i) => <span key={i} style={dot} />)}
      </div>
      <div style={{ position: 'absolute', bottom: 28, left: 70, display: 'flex', gap: 18 }}>
        {['#F28C62', '#F6B45F'].map((c) => <span key={c} style={{ width: 44, height: 44, borderRadius: '50%', background: c, boxShadow: 'inset 0 4px 0 rgba(255,255,255,.45), 0 4px 0 rgba(0,0,0,.3)' }} />)}
      </div>
      <div style={{ position: 'absolute', bottom: 40, right: 70, display: 'flex', gap: 12 }}>
        {[70, 50, 50].map((x, i) => <span key={i} style={{ width: x, height: 20, borderRadius: 10, background: 'rgba(0,0,0,.25)' }} />)}
      </div>
      <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 34, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 50% 35%, #3E86E0, #1B3F94 55%, #0F2358)', boxShadow: 'inset 0 0 70px rgba(150,210,255,.55), 0 0 90px rgba(120,188,235,.75)' }}>
        {children}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 2px, transparent 2px 6px), linear-gradient(125deg, rgba(255,255,255,.2), transparent 30%)' }} />
      </div>
    </div>
  )
}

export function parseStat(v: string) {
  const m = v.trim().match(/^([^\d-]*)(-?[\d.,]+)(.*)$/)
  if (!m) return null
  let num = m[2]
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(num)) num = num.replace(/\./g, '').replace(',', '.')
  else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(num)) num = num.replace(/,/g, '')
  else num = num.replace(',', '.')
  const n = parseFloat(num)
  if (Number.isNaN(n)) return null
  const di = num.indexOf('.')
  return { prefix: m[1], n, decimals: di >= 0 ? num.length - di - 1 : 0, suffix: m[3] }
}

export function AnimatedNumber({ value, style }: { value: string; style?: CSSProperties }) {
  const still = useContext(StillCtx)
  const reduce = useReducedMotion()
  const parsed = parseStat(value)
  const [shown, setShown] = useState(parsed ? (still || reduce ? parsed.n : 0) : 0)
  useEffect(() => {
    const p = parseStat(value)
    if (!p) return
    if (still || reduce) { setShown(p.n); return }
    const c = animate(0, p.n, { duration: 1.8, delay: 0.8, ease: [0.16, 1, 0.3, 1], onUpdate: setShown })
    return () => c.stop()
  }, [value, still, reduce])
  if (!parsed) return <span style={style}>{value}</span>
  const txt = shown.toLocaleString('id-ID', { minimumFractionDigits: parsed.decimals, maximumFractionDigits: parsed.decimals })
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{parsed.prefix}{txt}{parsed.suffix}</span>
}
