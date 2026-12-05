import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Repeat, SkipBack, SkipForward } from 'lucide-react'
import type { MusicTrack } from '../types'
import { loadSpotifyApi } from '../lib/spotify'
import type { EmbedController } from '../lib/spotify'
import { fmtTime } from '../lib/music'
import { DockFrame, dockBtn, dockMain } from './DockFrame'

/** Pemutar Spotify (iFrame API) untuk mode presentasi. Embed tetap terlihat sesuai ketentuan Spotify. */
export function MusicPlayer({ tracks, loop: loop0 = false }: { tracks: MusicTrack[]; loop?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const ctl = useRef<EmbedController | null>(null)
  const tracksRef = useRef(tracks)
  tracksRef.current = tracks
  const idxRef = useRef(0)
  const lastAdvance = useRef(0)
  const [loop, setLoop] = useState(loop0)
  const loopRef = useRef(loop)
  loopRef.current = loop
  const [idx, setIdx] = useState(0)
  const [ready, setReady] = useState(false)
  const [err, setErr] = useState('')
  const [st, setSt] = useState({ paused: true, buffering: false, pos: 0, dur: 0 })
  const has = tracks.length > 0

  const go = (n: number, autoplay = true) => {
    const list = tracksRef.current
    if (!list.length || !ctl.current) return
    const i = ((n % list.length) + list.length) % list.length
    idxRef.current = i
    setIdx(i)
    ctl.current.loadUri(list[i].uri)
    if (autoplay) setTimeout(() => ctl.current?.play(), 700)
  }

  useEffect(() => {
    if (!has) return
    let dead = false
    loadSpotifyApi()
      .then((api) => {
        if (dead || !host.current) return
        const mount = document.createElement('div')
        host.current.appendChild(mount)
        api.createController(mount, { uri: tracksRef.current[0].uri, width: '100%', height: 80 }, (c) => {
          if (dead) { c.destroy(); return }
          ctl.current = c
          setReady(true)
          c.addListener('playback_update', (e) => {
            const d = e.data
            setSt({ paused: d.isPaused, buffering: d.isBuffering, pos: d.position, dur: d.duration })
            const list = tracksRef.current
            const kind = list[idxRef.current]?.kind
            const ended = d.duration > 0 && d.isPaused && d.position >= d.duration - 400 && Date.now() - lastAdvance.current > 3000
            if ((kind === 'track' || kind === 'episode') && ended) {
              if (idxRef.current < list.length - 1) { lastAdvance.current = Date.now(); go(idxRef.current + 1) }
              else if (loopRef.current) { lastAdvance.current = Date.now(); go(0) }
            }
          })
        })
      })
      .catch(() => setErr('Pemutar Spotify gagal dimuat. Pastikan perangkat terhubung ke internet.'))
    return () => {
      dead = true
      ctl.current?.destroy()
      ctl.current = null
      if (host.current) host.current.innerHTML = ''
      setReady(false)
    }
    // eslint-disable-next-line
  }, [has])

  if (!has) return null
  const cur = tracks[idx]
  const playing = !st.paused
  const sub = err || (!ready ? 'Memuat pemutar…' : st.buffering ? 'Memuat…' : st.dur ? `${fmtTime(st.pos / 1000)} / ${fmtTime(st.dur / 1000)}` : 'Tekan play di pemutar')

  return (
    <DockFrame playing={playing} title={cur.title || 'Lagu Spotify'} subtitle={sub}>
      <div className="mt-2 flex items-center justify-center gap-2">
        <button className={dockBtn} disabled={!ready || tracks.length < 2} onClick={() => go(idx - 1)} aria-label="Lagu sebelumnya"><SkipBack size={16} /></button>
        <button className={dockMain} disabled={!ready} onClick={() => ctl.current?.togglePlay()} aria-label={playing ? 'Jeda musik' : 'Putar musik'}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
        <button className={dockBtn} disabled={!ready || tracks.length < 2} onClick={() => go(idx + 1)} aria-label="Lagu berikutnya"><SkipForward size={16} /></button>
        <button className={`${dockBtn} ${loop ? '!bg-iw-amber' : ''}`} onClick={() => setLoop((l) => !l)} aria-pressed={loop} aria-label={loop ? 'Ulangi: nyala' : 'Ulangi: mati'} title="Ulangi terus"><Repeat size={16} /></button>
      </div>
      <div ref={host} className="mt-2 overflow-hidden rounded-2xl bg-black/20" style={{ minHeight: 80 }} />
      <p className="mt-2 text-[11px] leading-snug text-iw-cream/80">Lagu penuh hanya jika kamu login Spotify di browser ini (desktop). Kalau tidak, yang terputar cuplikan 30 detik.</p>
    </DockFrame>
  )
}
