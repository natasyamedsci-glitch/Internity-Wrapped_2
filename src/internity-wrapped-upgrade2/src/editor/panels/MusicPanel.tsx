import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Headphones, Music2, Plus, Repeat, Trash2, Upload } from 'lucide-react'
import { Btn, Card, Field, Hint, inputCls } from '../ui'
import { AssetImg } from '../../present/kit'
import { useProject } from '../../store'
import { uid } from '../../lib/ids'
import { putAsset } from '../../lib/db'
import { removeAsset, useAssetUrl } from '../../lib/assets'
import { readId3 } from '../../lib/id3'
import { PhotoButton } from '../PhotoPicker'
import { fetchSpotifyTitle, parseSpotify } from '../../lib/spotify'
import { fmtSize, fmtTime, readDuration, resolveMode } from '../../lib/music'
import type { MusicMode } from '../../lib/music'
import type { AudioTrack, MusicTrack } from '../../types'

const KIND: Record<MusicTrack['kind'], string> = { track: 'Lagu', playlist: 'Playlist', album: 'Album', episode: 'Episode' }
const MAX_BYTES = 40 * 1024 * 1024
const MODES: { id: MusicMode; label: string }[] = [
  { id: 'off', label: 'Tanpa musik' },
  { id: 'audio', label: 'File audio' },
  { id: 'spotify', label: 'Spotify' },
]

const swap = <T,>(a: T[], i: number, d: number): T[] => {
  const j = i + d
  if (j < 0 || j >= a.length) return a
  const c = [...a]
  ;[c[i], c[j]] = [c[j], c[i]]
  return c
}

function AudioPreview({ assetId }: { assetId: string }) {
  const url = useAssetUrl(assetId)
  return url ? <audio controls src={url} className="mt-3 w-full" /> : <p className="mt-3 text-sm">Memuat…</p>
}

export function MusicPanel() {
  const { project, commit } = useProject()
  const mode = resolveMode(project)
  const loop = !!project.musicLoop
  const audio = project.audio ?? []
  const tracks = project.music ?? []
  const fileIn = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [err, setErr] = useState('')
  const [aerr, setAerr] = useState('')
  const [busy, setBusy] = useState('')
  const [listening, setListening] = useState<string | null>(null)

  const setAudio = (next: AudioTrack[]) => commit((p) => ({ ...p, audio: next }))
  const setTracks = (next: MusicTrack[]) => commit((p) => ({ ...p, music: next }))

  const addFiles = async (files: FileList) => {
    setAerr('')
    const added: AudioTrack[] = []
    const problems: string[] = []
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg|aac|flac|opus)$/i.test(f.name)) { problems.push(`${f.name}: bukan file audio`); continue }
      if (f.size > MAX_BYTES) { problems.push(`${f.name}: lebih dari 40 MB`); continue }
      setBusy(`Menyimpan ${f.name}…`)
      const id = uid()
      await putAsset(id, f)
      const tag = await readId3(f) // judul, artis & cover dari tag mp3 (bila ada)
      let cover: string | undefined
      if (tag.cover) { cover = uid(); await putAsset(cover, tag.cover) }
      added.push({ id: uid(), assetId: id, title: tag.title || f.name.replace(/\.[^.]+$/, ''), artist: tag.artist, cover, durationSec: await readDuration(f), sizeBytes: f.size })
    }
    setBusy('')
    if (added.length) commit((p) => ({ ...p, audio: [...(p.audio ?? []), ...added], musicMode: p.musicMode ?? 'audio' }))
    if (problems.length) setAerr(problems.join(' · '))
  }

  const addSpotify = async () => {
    const parsed = parseSpotify(url)
    if (!parsed) { setErr('Link tidak dikenali. Tempel link dari Spotify: Bagikan → Salin link lagu (open.spotify.com/track/...). Link pendek spotify.link belum didukung.'); return }
    if (tracks.some((t) => t.uri === parsed.uri)) { setErr('Lagu ini sudah ada di daftar.'); return }
    setErr(''); setBusy('Menambah…')
    const name = title.trim() || (await fetchSpotifyTitle(parsed.url))
    setBusy('')
    setTracks([...tracks, { id: uid(), kind: parsed.kind, uri: parsed.uri, url: parsed.url, title: name }])
    setUrl(''); setTitle('')
  }

  return (
    <div className="grid gap-5">
      <Card title="Musik presentasi">
        <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Sumber musik">
          {MODES.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => commit((p) => ({ ...p, musicMode: m.id }))} className={`iw-btn rounded-full border-2 px-4 py-1.5 font-display text-sm font-semibold ${mode === m.id ? 'border-iw-night bg-iw-sunset text-white' : 'border-iw-wood/25 bg-white/70'}`}>{m.label}</button>
          ))}
          <label className={`ml-auto flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-1.5 font-display text-sm font-semibold ${loop ? 'border-iw-night bg-iw-amber' : 'border-iw-wood/25 bg-white/70'}`}>
            <input type="checkbox" className="sr-only" checked={loop} onChange={(e) => commit((p) => ({ ...p, musicLoop: e.target.checked }))} />
            <Repeat size={16} />Ulangi terus (loop) {loop ? 'nyala' : 'mati'}
          </label>
        </div>
        <p className="mt-3 text-sm text-iw-night/70">Hanya satu sumber yang diputar saat presentasi. Loop mengulang seluruh daftar dari awal; kalau hanya satu lagu, lagu itu diulang. Pemutar tetap bisa mengubah loop saat presentasi.</p>
      </Card>

      <Card title={`File audio (${audio.length})`} right={mode === 'audio' ? <span className="rounded-full bg-iw-green/20 px-3 py-1 text-xs font-bold text-[#146B45]">Aktif</span> : undefined}>
        <Hint>Upload mp3, m4a, wav, ogg, atau flac (maks 40 MB per file). Untuk mp3, judul, artis, dan cover diambil otomatis dari tag lagu bila ada; kamu juga bisa menambah/ganti cover manual. File disimpan di browser ini dan ikut tersinkron saat “Simpan ke cloud”, jadi file besar membuat sinkron lebih lama. Pakai musik yang memang boleh kamu gunakan.</Hint>
        <input ref={fileIn} hidden type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.opus" multiple onChange={(e) => { const f = e.target.files; if (f?.length) void addFiles(f); e.target.value = '' }} />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Btn variant="primary" disabled={!!busy} onClick={() => fileIn.current?.click()}><Upload size={16} />Upload file audio</Btn>
          {busy && <span role="status" className="text-sm">{busy}</span>}
        </div>
        {aerr && <p role="alert" className="mt-3 rounded-xl bg-[#FBD5CF] px-3 py-2 text-sm text-[#9B2C1E]">{aerr}</p>}
        <ul className="mt-4 grid gap-3">
          {audio.map((t, i) => (
            <li key={t.id} className="rounded-2xl border-2 border-iw-wood/20 bg-white/70 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-iw-wood/25 bg-iw-paper">
                  {t.cover ? <AssetImg id={t.cover} style={{ width: '100%', height: '100%' }} /> : <Music2 size={24} className="text-iw-sunset" />}
                </div>
                <div className="min-w-0 flex-1">
                  <input aria-label="Judul lagu" className={inputCls} value={t.title} onChange={(e) => setAudio(audio.map((x) => (x.id === t.id ? { ...x, title: e.target.value } : x)))} />
                  <input aria-label="Artis" className={`${inputCls} mt-1`} placeholder="Artis (opsional)" value={t.artist ?? ''} onChange={(e) => setAudio(audio.map((x) => (x.id === t.id ? { ...x, artist: e.target.value } : x)))} />
                  <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-iw-night/55">
                    {i + 1}. {t.durationSec ? fmtTime(t.durationSec) : '–:––'}{t.sizeBytes ? ` · ${fmtSize(t.sizeBytes)}` : ''}
                    <PhotoButton aspect={1} onSaved={(cid) => { void removeAsset(t.cover); setAudio(audio.map((x) => (x.id === t.id ? { ...x, cover: cid } : x))) }}>{t.cover ? 'Ganti cover' : 'Tambah cover'}</PhotoButton>
                    {t.cover && <Btn small onClick={() => { void removeAsset(t.cover); setAudio(audio.map((x) => (x.id === t.id ? { ...x, cover: undefined } : x))) }}>Hapus cover</Btn>}
                  </span>
                </div>
                <Btn small onClick={() => setListening(listening === t.id ? null : t.id)}><Headphones size={14} />{listening === t.id ? 'Tutup' : 'Dengar'}</Btn>
                <Btn small onClick={() => setAudio(swap(audio, i, -1))} aria-label="Naik"><ArrowUp size={14} /></Btn>
                <Btn small onClick={() => setAudio(swap(audio, i, 1))} aria-label="Turun"><ArrowDown size={14} /></Btn>
                <Btn small variant="danger" onClick={() => setAudio(audio.filter((x) => x.id !== t.id))} aria-label="Hapus lagu"><Trash2 size={14} /></Btn>
              </div>
              {listening === t.id && <AudioPreview assetId={t.assetId} />}
            </li>
          ))}
        </ul>
        {!audio.length && <p className="mt-3 text-sm text-iw-night/60">Belum ada file audio.</p>}
      </Card>

      <Card title={`Link Spotify (${tracks.length})`} right={mode === 'spotify' ? <span className="rounded-full bg-iw-green/20 px-3 py-1 text-xs font-bold text-[#146B45]">Aktif</span> : undefined}>
        <Hint>Lagu penuh hanya terputar kalau yang presentasi login Spotify di browser desktop yang sama (bukan incognito). Tanpa login: cuplikan ±30 detik. Akun Spotify gratis bisa memutar iklan. Autoplay bisa diblokir browser, jadi tekan play sekali di awal.</Hint>
        <div className="mt-4 grid gap-3 md:grid-cols-[1.6fr_1fr_auto] md:items-end">
          <Field label="Link Spotify"><input className={inputCls} value={url} placeholder="https://open.spotify.com/track/…" onChange={(e) => { setUrl(e.target.value); setErr('') }} onKeyDown={(e) => e.key === 'Enter' && url && void addSpotify()} /></Field>
          <Field label="Judul (opsional)"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Btn variant="primary" disabled={!url.trim() || !!busy} onClick={() => void addSpotify()}><Plus size={16} />Tambah</Btn>
        </div>
        {err && <p role="alert" className="mt-3 rounded-xl bg-[#FBD5CF] px-3 py-2 text-sm text-[#9B2C1E]">{err}</p>}
        <ul className="mt-4 grid gap-3">
          {tracks.map((t, i) => (
            <li key={t.id} className="rounded-2xl border-2 border-iw-wood/20 bg-white/70 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-iw-sunset font-display font-bold text-white">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <input aria-label="Judul lagu" className={inputCls} value={t.title} placeholder="Judul lagu" onChange={(e) => setTracks(tracks.map((x) => (x.id === t.id ? { ...x, title: e.target.value } : x)))} />
                  <span className="mt-1 block text-xs text-iw-night/55">{KIND[t.kind]} · {t.url.replace('https://', '')}</span>
                </div>
                <Btn small onClick={() => setListening(listening === t.id ? null : t.id)}><Headphones size={14} />{listening === t.id ? 'Tutup' : 'Dengar'}</Btn>
                <Btn small onClick={() => setTracks(swap(tracks, i, -1))} aria-label="Naik"><ArrowUp size={14} /></Btn>
                <Btn small onClick={() => setTracks(swap(tracks, i, 1))} aria-label="Turun"><ArrowDown size={14} /></Btn>
                <Btn small variant="danger" onClick={() => setTracks(tracks.filter((x) => x.id !== t.id))} aria-label="Hapus lagu"><Trash2 size={14} /></Btn>
              </div>
              {listening === t.id && <iframe title={`Pratinjau ${t.title || 'lagu'}`} className="mt-3 w-full rounded-xl" height={t.kind === 'track' ? 80 : 152} style={{ border: 0 }} allow="encrypted-media; autoplay; clipboard-write" loading="lazy" src={`https://open.spotify.com/embed/${t.kind}/${t.uri.split(':')[2]}`} />}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
