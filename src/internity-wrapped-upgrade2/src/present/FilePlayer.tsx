import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Repeat, SkipBack, SkipForward, Volume2 } from 'lucide-react'
import type { AudioTrack } from '../types'
import { useAssetUrl } from '../lib/assets'
import { fmtTime } from '../lib/music'
import { DockFrame, dockBtn, dockMain } from './DockFrame'

/** Pemutar file audio sendiri (mp3/m4a/wav/…) dengan loop. */
export function FilePlayer({ tracks, loop: loop0 }: { tracks: AudioTrack[]; loop: boolean }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [idx, setIdx] = useState(0)
  const [loop, setLoop] = useState(loop0)
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(0)
  const [dur, setDur] = useState(0)
  const [vol, setVol] = useState(0.8)
  const [blocked, setBlocked] = useState(false)
  const wantPlay = useRef(true)
  const cur = tracks[idx]
  const url = useAssetUrl(cur?.assetId)
  const coverUrl = useAssetUrl(cur?.cover)
  const single = tracks.length === 1

  useEffect(() => {
    const a = audio.current
    if (!a || !url || !wantPlay.current) return
    a.play().then(() => setBlocked(false)).catch(() => setBlocked(true))
  }, [url])
  useEffect(() => { if (audio.current) audio.current.volume = vol }, [vol])

  if (!tracks.length) return null

  const toggle = () => {
    const a = audio.current
    if (!a) return
    if (a.paused) { wantPlay.current = true; a.play().then(() => setBlocked(false)).catch(() => setBlocked(true)) }
    else { wantPlay.current = false; a.pause() }
  }
  const go = (n: number) => { wantPlay.current = true; setPos(0); setIdx(((n % tracks.length) + tracks.length) % tracks.length) }
  const ended = () => {
    if (idx < tracks.length - 1) go(idx + 1)
    else if (loop) go(0)
    else { setPlaying(false); wantPlay.current = false }
  }
  const time = `${fmtTime(pos)} / ${fmtTime(dur || cur.durationSec || 0)}`
  const sub = !url ? 'Memuat…' : blocked && !playing ? 'Tekan play untuk mulai' : cur.artist ? `${cur.artist} · ${time}` : time

  return (
    <DockFrame playing={playing} title={cur.title || 'Lagu'} subtitle={sub} coverUrl={coverUrl}>
      <audio
        ref={audio} src={url} preload="auto" loop={loop && single}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setPos(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} onEnded={ended}
      />
      <input aria-label="Posisi lagu" type="range" min={0} max={dur || cur.durationSec || 0} step={0.5} value={Math.min(pos, dur || 0)} onChange={(e) => { if (audio.current) audio.current.currentTime = +e.target.value }} className="mt-3 w-full accent-[#F6B45F]" />
      <div className="mt-1 flex items-center justify-center gap-2">
        <button className={dockBtn} onClick={() => (pos > 3 ? audio.current && (audio.current.currentTime = 0) : go(idx - 1))} disabled={!url} aria-label="Lagu sebelumnya"><SkipBack size={16} /></button>
        <button className={dockMain} onClick={toggle} disabled={!url} aria-label={playing ? 'Jeda musik' : 'Putar musik'}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
        <button className={dockBtn} onClick={() => go(idx + 1)} disabled={!url || single} aria-label="Lagu berikutnya"><SkipForward size={16} /></button>
        <button className={`${dockBtn} ${loop ? '!bg-iw-amber' : ''}`} onClick={() => setLoop((l) => !l)} aria-pressed={loop} aria-label={loop ? 'Ulangi: nyala' : 'Ulangi: mati'} title="Ulangi terus"><Repeat size={16} /></button>
      </div>
      <label className="mt-2 flex items-center gap-2 text-iw-cream">
        <Volume2 size={16} />
        <input aria-label="Volume" type="range" min={0} max={1} step={0.02} value={vol} onChange={(e) => setVol(+e.target.value)} className="flex-1 accent-[#F28C62]" />
      </label>
      {tracks.length > 1 && <p className="mt-1 text-[11px] text-iw-cream/75">Lagu {idx + 1} dari {tracks.length}{loop ? ' · ulangi daftar' : ''}</p>}
    </DockFrame>
  )
}
