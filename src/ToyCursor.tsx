import { useEffect, useRef } from 'react'

/** Kursor mainan: bola kecil + cincin yang mengikuti. Kursor native tetap aktif; mati otomatis di perangkat sentuh. */
export function ToyCursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, big = false
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      big = !!(e.target as HTMLElement)?.closest?.('button,a,select,input,textarea,label,[role=button]')
    }
    const tick = () => {
      rx += (x - rx) * 0.2; ry += (y - ry) * 0.2
      if (dot.current) dot.current.style.transform = `translate3d(${x - 5}px,${y - 5}px,0)`
      if (ring.current) ring.current.style.transform = `translate3d(${rx - 18}px,${ry - 18}px,0) scale(${big ? 1.5 : 1})`
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])
  return (
    <>
      <div ref={ring} className="iw-cursor" aria-hidden style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid #F28C62', opacity: 0.7, transition: 'scale .2s' }} />
      <div ref={dot} className="iw-cursor" aria-hidden style={{ width: 10, height: 10, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFE2A0, #F28C62)', boxShadow: '0 2px 4px rgba(0,0,0,.3)' }} />
    </>
  )
}
