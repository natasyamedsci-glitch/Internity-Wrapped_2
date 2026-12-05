import type { Project } from '../types'

export type MusicMode = 'off' | 'spotify' | 'audio'

/** Sumber musik aktif. Kalau belum dipilih: pakai file audio bila ada, lalu Spotify. */
export function resolveMode(p: Project): MusicMode {
  if (p.musicMode) return p.musicMode
  if ((p.audio?.length ?? 0) > 0) return 'audio'
  if ((p.music?.length ?? 0) > 0) return 'spotify'
  return 'off'
}

export const fmtTime = (sec: number): string => {
  if (!isFinite(sec) || sec < 0) return '0:00'
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`
}
export const fmtSize = (b: number): string => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

export function readDuration(file: Blob): Promise<number | undefined> {
  return new Promise((res) => {
    const a = new Audio()
    const u = URL.createObjectURL(file)
    const done = (v?: number) => { URL.revokeObjectURL(u); res(v) }
    a.preload = 'metadata'
    a.onloadedmetadata = () => done(isFinite(a.duration) ? Math.round(a.duration) : undefined)
    a.onerror = () => done(undefined)
    a.src = u
  })
}
