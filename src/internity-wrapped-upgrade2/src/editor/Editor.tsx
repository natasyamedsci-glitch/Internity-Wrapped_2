import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Cloud, History, LayoutGrid, Music, Play, Palette, Settings2, Tags, Undo2, Users } from 'lucide-react'
import { useProject } from '../store'
import { Btn, inputCls } from './ui'
import { OverviewPanel } from './panels/OverviewPanel'
import { CategoriesPanel } from './panels/CategoriesPanel'
import { ProfilesPanel } from './panels/ProfilesPanel'
import { ThemePanel } from './panels/ThemePanel'
import { MusicPanel } from './panels/MusicPanel'
import { PreviewPane, PreviewPanel } from './panels/PreviewPanel'
import { listBackups } from '../lib/db'
import { saveToCloud } from '../lib/cloud'
import type { BackupRecord } from '../types'

type Tab = 'overview' | 'categories' | 'profiles' | 'theme' | 'music' | 'preview'
const TABS: { id: Tab; label: string; icon: typeof Settings2 }[] = [
  { id: 'overview', label: 'Overview', icon: Settings2 },
  { id: 'categories', label: 'Kategori', icon: Tags },
  { id: 'profiles', label: 'Profil', icon: Users },
  { id: 'theme', label: 'Tema & aset', icon: Palette },
  { id: 'music', label: 'Musik', icon: Music },
  { id: 'preview', label: 'Preview & ekspor', icon: LayoutGrid },
]
const tm = (t: number) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

export function Editor({ onPresent, onLibrary }: { onPresent: (i: number) => void; onLibrary: () => void }) {
  const { project, commit, undo, canUndo, status, savedAt, replace } = useProject()
  const [tab, setTab] = useState<Tab>('overview')
  const [idx, setIdx] = useState(0)
  const [backups, setBackups] = useState<BackupRecord[] | null>(null)
  const [cloud, setCloud] = useState<{ s: 'idle' | 'busy' | 'ok' | 'warn' | 'err'; m: string }>({ s: 'idle', m: '' })
  const menu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!backups) return
    const off = (e: MouseEvent) => { if (!menu.current?.contains(e.target as Node)) setBackups(null) }
    document.addEventListener('mousedown', off)
    return () => document.removeEventListener('mousedown', off)
  }, [backups])

  const statusText = status === 'saving' ? 'Menyimpan…' : status === 'error' ? 'Gagal menyimpan lokal' : savedAt ? `Tersimpan ${tm(savedAt)}` : 'Tersimpan di perangkat'
  const statusCls = status === 'error' ? 'bg-[#FBD5CF] text-[#9B2C1E]' : status === 'saving' ? 'bg-iw-amber/40' : 'bg-iw-green/20 text-[#146B45]'
  const doCloud = async () => {
    setCloud({ s: 'busy', m: 'Menyimpan ke cloud…' })
    try {
      const r = await saveToCloud(project)
      if (!r.failed.length) { setCloud({ s: 'ok', m: `Cloud ${tm(Date.now())}` }); return }
      const reason = r.failed[0].reason
      const hint = /mime/i.test(reason)
        ? ' Buka Supabase → Storage → bucket → Edit bucket → di "Allowed MIME types" kosongkan atau tambahkan audio/* (dan image/*), lalu Simpan ke cloud lagi.'
        : /size|large|exceed/i.test(reason) ? ' File melebihi batas ukuran bucket/proyek Supabase.' : ''
      setCloud({ s: 'warn', m: `Data proyek tersimpan, tapi ${r.failed.length} file gagal diunggah (${reason}).${hint}` })
    } catch (e) { setCloud({ s: 'err', m: e instanceof Error ? e.message : 'Gagal' }) }
  }

  return (
    <div className="iw-workspace min-h-full">
      <header className="iw-wood-bar sticky top-0 z-30 flex flex-wrap items-center gap-3 px-4 py-3 text-iw-cream md:px-6" style={{ borderRadius: '0 0 28px 28px' }}>
        <Btn small onClick={onLibrary} aria-label="Kembali ke Library"><ArrowLeft size={16} />Library</Btn>
        <input aria-label="Judul Wrapped" className={`${inputCls} !w-auto min-w-[180px] flex-1 !bg-iw-cream/95 font-display !text-lg font-bold md:max-w-md`} value={project.title} onChange={(e) => commit((x) => ({ ...x, title: e.target.value }))} />
        <span role="status" className={`rounded-full px-3 py-1 text-sm font-semibold text-iw-night ${statusCls}`}>{statusText}</span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Btn small disabled={!canUndo} onClick={undo}><Undo2 size={15} />Undo</Btn>
          <div className="relative" ref={menu}>
            <Btn small onClick={async () => setBackups(backups ? null : await listBackups(project.id))}><History size={15} />Backup</Btn>
            {backups && (
              <div className="iw-paper-card absolute right-0 z-40 mt-2 w-64 rounded-2xl p-2 text-iw-night">
                {!backups.length && <p className="p-2 text-sm">Belum ada backup. Backup dibuat otomatis tiap beberapa menit saat mengedit.</p>}
                {backups.map((b) => (
                  <button key={b.key} type="button" className="flex w-full justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-white" onClick={() => { if (confirm('Pulihkan backup ini? Kondisi sekarang bisa dikembalikan lewat Undo.')) { replace(b.project); setBackups(null) } }}>
                    <span>{new Date(b.at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</span><span className="font-semibold text-iw-sunset">Pulihkan</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Btn small variant="sky" disabled={cloud.s === 'busy'} onClick={doCloud} title={cloud.m}><Cloud size={15} />{cloud.s === 'busy' ? 'Menyimpan…' : cloud.s === 'ok' ? cloud.m : cloud.s === 'warn' ? 'Coba simpan lagi' : 'Simpan ke cloud'}</Btn>
          <Btn variant="primary" onClick={() => onPresent(idx)}><Play size={16} />Presentasikan</Btn>
        </div>
        {cloud.s === 'err' && <p role="alert" className="w-full rounded-xl bg-[#FBD5CF] px-3 py-1.5 text-sm text-[#9B2C1E]">Cloud: {cloud.m}</p>}
        {cloud.s === 'warn' && <p role="alert" className="w-full rounded-xl bg-[#FCE3B9] px-3 py-1.5 text-sm text-iw-night">Cloud: {cloud.m}</p>}
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-5 p-4 md:p-6 lg:grid-cols-[220px_1fr] xl:grid-cols-[220px_1fr_440px]">
        <nav aria-label="Bagian editor" className="flex gap-2 overflow-x-auto lg:sticky lg:top-24 lg:flex-col lg:self-start">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id} className={`iw-tab flex shrink-0 items-center gap-2 rounded-2xl px-4 py-3 font-display text-[15px] font-semibold ${tab === t.id ? 'bg-iw-sunset text-white shadow-[0_4px_0_#C95F38] lg:translate-x-2' : 'iw-paper-card text-iw-night'}`}>
              <t.icon size={18} />{t.label}
            </button>
          ))}
        </nav>
        <main className="min-w-0">
          {tab === 'overview' && <OverviewPanel />}
          {tab === 'categories' && <CategoriesPanel onSelect={setIdx} />}
          {tab === 'profiles' && <ProfilesPanel />}
          {tab === 'theme' && <ThemePanel />}
          {tab === 'music' && <MusicPanel />}
          {tab === 'preview' && <PreviewPanel index={idx} setIndex={setIdx} onPresent={onPresent} onImported={onLibrary} />}
        </main>
        {tab !== 'preview' && (
          <aside className="hidden xl:block"><div className="sticky top-24"><PreviewPane index={idx} setIndex={setIdx} compact /></div></aside>
        )}
      </div>
    </div>
  )
}
