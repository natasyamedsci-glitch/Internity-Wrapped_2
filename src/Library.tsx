import { useCallback, useEffect, useRef, useState } from 'react'
import { Cloud, CloudDownload, FolderOpen, Gift, Plus, Trash2, Upload, UserRound } from 'lucide-react'
import type { Project } from './types'
import { deleteProject, listProjects, putProject } from './lib/db'
import { createProject, sampleProject } from './lib/defaults'
import { deleteFromCloud, listCloud, loadFromCloud } from './lib/cloud'
import type { CloudRow } from './lib/cloud'
import { ensureSession, sessionInfo, signInWithEmail, signOut, supabase } from './lib/supabase'
import { importBundle } from './lib/exporter'
import { assetIds, removeAsset } from './lib/assets'
import { Btn, Card, Hint, inputCls } from './editor/ui'

const when = (t: number) => new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })

export function Library({ onOpen }: { onOpen: (p: Project) => void }) {
  const [items, setItems] = useState<Project[] | null>(null)
  const [cloud, setCloud] = useState<CloudRow[] | null>(null)
  const [msg, setMsg] = useState('')
  const [email, setEmail] = useState('')
  const [who, setWho] = useState<{ guest: boolean; email?: string } | null>(null)
  const fileIn = useRef<HTMLInputElement>(null)

  const refresh = useCallback(async () => {
    setItems(await listProjects())
    setWho(await sessionInfo())
  }, [])
  useEffect(() => { void refresh() }, [refresh])

  const guard = async (fn: () => Promise<void>) => {
    setMsg('')
    try { await fn() } catch (e) { setMsg(e instanceof Error ? e.message : String(e)) }
  }
  const create = (p: Project) => guard(async () => { await putProject(p); onOpen(p) })

  return (
    <div className="iw-workspace min-h-full">
      <header className="iw-wood-bar px-6 py-10 text-center text-iw-cream md:py-14" style={{ borderRadius: '0 0 48px 48px' }}>
        <h1 className="font-display text-5xl font-bold drop-shadow-[0_4px_0_rgba(50,25,12,.55)] md:text-7xl">Internity Wrapped</h1>
        <p className="mx-auto mt-3 max-w-xl text-lg text-iw-cream/90">Buka kotak mainan, rapikan kenangan, lalu presentasikan perjalanan BPMates.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Btn variant="primary" onClick={() => create(createProject())}><Plus size={18} />Buat Wrapped baru</Btn>
          <Btn variant="sky" onClick={() => create(sampleProject())}><Gift size={18} />Coba proyek contoh</Btn>
          <input ref={fileIn} hidden type="file" accept=".zip" onChange={(e) => { const f = e.target.files?.[0]; if (f) void guard(async () => { const p = await importBundle(f); await putProject(p); await refresh() }); e.target.value = '' }} />
          <Btn onClick={() => fileIn.current?.click()}><Upload size={18} />Impor paket</Btn>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 p-5 md:p-8">
        {msg && <p role="alert" className="rounded-2xl bg-[#FBD5CF] px-4 py-3 text-sm font-semibold text-[#9B2C1E]">{msg}</p>}
        <Card title="Wrapped saya">
          {items === null && <p>Memuat…</p>}
          {items?.length === 0 && <Hint>Belum ada Wrapped di perangkat ini. Mulai dengan “Buat Wrapped baru”, atau coba proyek contoh untuk melihat tampilannya dulu.</Hint>}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items?.map((p, i) => (
              <li key={p.id} className="iw-paper-card flex flex-col gap-3 rounded-3xl p-4" style={{ transform: `rotate(${(i % 3 - 1) * 0.7}deg)` }}>
                <div className="grid h-24 place-items-center rounded-2xl bg-gradient-to-br from-iw-amber to-iw-sunset font-display text-2xl font-bold text-white shadow-inner">{p.title.slice(0, 18) || 'Wrapped'}</div>
                <div>
                  <p className="truncate font-display text-lg font-bold">{p.title || 'Tanpa judul'}</p>
                  <p className="text-xs text-iw-night/60">{p.categories.length} kategori · {p.profiles.length} profil · {when(p.updatedAt)}</p>
                </div>
                <div className="mt-auto flex gap-2">
                  <Btn variant="primary" className="flex-1" onClick={() => onOpen(p)}><FolderOpen size={16} />Buka</Btn>
                  <Btn variant="danger" aria-label={`Hapus ${p.title}`} onClick={() => guard(async () => { if (!confirm(`Hapus "${p.title}" dari perangkat ini? Salinan di cloud (jika ada) tidak ikut terhapus.`)) return; for (const a of assetIds(p)) await removeAsset(a); await deleteProject(p.id); await refresh() })}><Trash2 size={16} /></Btn>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Cloud & akun" right={<Cloud className="text-iw-sky" />}>
          {!supabase ? <Hint>Supabase belum dikonfigurasi. Isi <code>.env.local</code> lalu jalankan ulang <code>npm run dev</code>.</Hint> : (
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <UserRound size={18} />
                <span>{who ? (who.guest ? 'Masuk sebagai tamu' : who.email) : 'Belum masuk'}</span>
                {!who && <Btn small variant="green" onClick={() => guard(async () => { await ensureSession(); await refresh() })}>Lanjut sebagai tamu</Btn>}
                {who && <Btn small onClick={() => guard(async () => { await signOut(); setCloud(null); await refresh() })}>Keluar</Btn>}
              </div>
              <div className="flex flex-wrap gap-2">
                <input aria-label="Email" type="email" className={`${inputCls} !w-auto min-w-[220px] flex-1`} placeholder="email@kamu.com (tautan masuk)" value={email} onChange={(e) => setEmail(e.target.value)} />
                <Btn disabled={!email} onClick={() => guard(async () => { await signInWithEmail(email); setMsg('Cek email kamu untuk tautan masuk.') })}>Kirim tautan masuk</Btn>
              </div>
              <div>
                <Btn variant="sky" onClick={() => guard(async () => { setCloud(await listCloud()) })}><CloudDownload size={16} />Lihat Wrapped di cloud</Btn>
                {cloud && !cloud.length && <p className="mt-3 text-sm">Belum ada Wrapped di cloud untuk akun ini.</p>}
                <ul className="mt-3 grid gap-2">
                  {cloud?.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/70 px-4 py-2">
                      <span><b className="font-display">{r.title}</b> <span className="text-xs text-iw-night/60">· {when(Date.parse(r.updated_at))}</span></span>
                      <span className="flex gap-2">
                        <Btn small variant="green" onClick={() => guard(async () => { const p = await loadFromCloud(r.id); onOpen(p) })}>Buka</Btn>
                        <Btn small variant="danger" aria-label="Hapus dari cloud" onClick={() => guard(async () => { if (!confirm(`Hapus "${r.title}" dari cloud?`)) return; await deleteFromCloud(r.id); setCloud(await listCloud()) })}><Trash2 size={14} /></Btn>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </Card>
      </main>
    </div>
  )
}
