import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Music } from 'lucide-react'

/** Bingkai pemutar musik bergaya kayu (piringan hitam + equalizer + sampul). Dipakai pemutar file & Spotify. */
export function DockFrame({ playing, title, subtitle, coverUrl, children }: { playing: boolean; title: string; subtitle: string; coverUrl?: string; children: ReactNode }) {
  const [open, setOpen] = useState(true)
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => setOpen(false), 3500)
    return () => clearTimeout(t)
  }, [playing])
  const spin = playing ? 'iw-spin 3.2s linear infinite' : 'none'
  const disc = 'repeating-radial-gradient(circle, #1b1b24 0 2px, #2a2a38 2px 4px)'

  return (
    <div data-controls className="fixed z-[70] transition-transform duration-500" style={{ top: 'max(12px, env(safe-area-inset-top))', right: 12, width: 'min(340px, calc(100vw - 24px))', transform: open ? 'none' : 'translateX(calc(100% + 12px))', transitionTimingFunction: 'var(--ease-soft)' }}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Lipat pemutar musik' : 'Buka pemutar musik'} aria-expanded={open} className={`iw-btn absolute top-3 grid h-11 w-11 place-items-center rounded-full bg-iw-sunset text-white shadow-[0_4px_0_#C95F38,0_10px_20px_rgba(0,0,0,.35)] ${playing ? 'iw-bob' : ''}`} style={{ left: -52 }}>
        <Music size={20} />
      </button>
      <div className="iw-wood-bar rounded-3xl p-3">
        <div className="flex items-center gap-3">
          <div aria-hidden className="relative h-12 w-12 shrink-0 rounded-full shadow-[0_4px_10px_rgba(0,0,0,.5)]" style={{ background: disc, animation: spin }}>
            <span className="absolute inset-[34%] rounded-full bg-iw-sunset" /><span className="absolute inset-[46%] rounded-full bg-iw-cream" />
          </div>
          <div className="min-w-0 flex-1 text-iw-cream">
            <p className="truncate font-display text-[15px] font-bold leading-tight">{title}</p>
            <p className="truncate text-xs tabular-nums opacity-80" role="status">{subtitle}</p>
          </div>
          <div aria-hidden className="flex h-7 items-end gap-[3px]">
            {[0, 1, 2, 3].map((i) => <span key={i} className="w-[4px] origin-bottom rounded-full bg-iw-amber" style={{ height: '100%', transform: 'scaleY(.3)', animation: playing ? `iw-eq ${0.7 + i * 0.17}s ease-in-out ${i * 0.1}s infinite` : 'none' }} />)}
          </div>
        </div>
        {coverUrl && (
          <div aria-hidden className="relative mx-auto mt-3 h-[150px] w-[250px]">
            <div className="absolute right-0 top-[5px] h-[140px] w-[140px] rounded-full shadow-[0_6px_14px_rgba(0,0,0,.5)]" style={{ background: disc, animation: spin }}>
              <span className="absolute inset-[32%] rounded-full bg-iw-sunset" /><span className="absolute inset-[47%] rounded-full bg-iw-cream" />
            </div>
            <img src={coverUrl} alt="" className="absolute left-0 top-0 z-10 h-[150px] w-[150px] rounded-xl object-cover shadow-[0_10px_24px_rgba(0,0,0,.55)]" style={{ transform: 'rotate(-3deg)' }} />
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

export const dockBtn = 'iw-btn grid h-9 w-9 place-items-center rounded-full bg-iw-cream text-iw-night shadow-[0_3px_0_#C99A63] disabled:opacity-40'
export const dockMain = `${dockBtn} !h-11 !w-11 !bg-iw-sunset !text-white !shadow-[0_3px_0_#C95F38]`
