import { Card, Field, inputCls } from '../ui'
import { useProject } from '../../store'
import { ACCENTS } from '../../lib/theme'
import { REVEAL_LABELS } from '../../lib/defaults'
import type { AccentId, RevealId } from '../../types'

export function OverviewPanel() {
  const { project: p, commit } = useProject()
  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => commit((x) => ({ ...x, [k]: v }))
  return (
    <div className="grid gap-5">
      <Card title="Identitas Wrapped">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Judul"><input className={inputCls} value={p.title} onChange={(e) => set('title', e.target.value)} /></Field>
          <Field label="Subjudul"><input className={inputCls} value={p.subtitle} onChange={(e) => set('subtitle', e.target.value)} /></Field>
          <Field label="Organisasi"><input className={inputCls} value={p.orgName} onChange={(e) => set('orgName', e.target.value)} /></Field>
          <Field label="Periode"><input className={inputCls} value={p.period} placeholder="mis. 2025/2026" onChange={(e) => set('period', e.target.value)} /></Field>
          <Field label="Pesan penutup" className="sm:col-span-2"><textarea className={inputCls} rows={2} value={p.closingMessage} onChange={(e) => set('closingMessage', e.target.value)} /></Field>
        </div>
      </Card>
      <Card title="Presentasi">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Auto-advance" hint="0 = manual. Pause/resume tetap tersedia saat presentasi.">
            <select className={inputCls} value={p.autoAdvanceSec} onChange={(e) => set('autoAdvanceSec', +e.target.value)}>
              {[0, 5, 8, 12, 20, 30].map((s) => <option key={s} value={s}>{s === 0 ? 'Manual' : `${s} detik per slide`}</option>)}
            </select>
          </Field>
          <Field label="Reveal bawaan untuk kategori baru">
            <select className={inputCls} value={p.defaultReveal} onChange={(e) => set('defaultReveal', e.target.value as RevealId)}>
              {(Object.keys(REVEAL_LABELS) as RevealId[]).map((r) => <option key={r} value={r}>{REVEAL_LABELS[r]}</option>)}
            </select>
          </Field>
        </div>
        <div className="mt-5">
          <span className="mb-2 block font-display text-[15px] font-semibold text-iw-deep">Warna aksen mainan</span>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(ACCENTS) as AccentId[]).map((a) => (
              <button key={a} type="button" aria-pressed={p.theme.accent === a} onClick={() => commit((x) => ({ ...x, theme: { ...x.theme, accent: a } }))} className={`iw-btn flex items-center gap-2 rounded-full border-2 px-3 py-1.5 font-display text-sm font-semibold ${p.theme.accent === a ? 'border-iw-night bg-white' : 'border-transparent bg-iw-paper'}`}>
                <span className="h-5 w-5 rounded-full shadow-inner" style={{ background: ACCENTS[a].main }} />{ACCENTS[a].label}
              </button>
            ))}
          </div>
        </div>
      </Card>
      <Card title="Slide BPMates (perkenalan semua intern)">
        <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
          <label className="flex items-center gap-2 font-display text-[15px] font-semibold">
            <input type="checkbox" className="h-5 w-5 accent-[#F28C62]" checked={p.showCrewSlide !== false} onChange={(e) => set('showCrewSlide', e.target.checked)} />
            Tampilkan slide semua BPMates setelah cover
          </label>
          <Field label="Judul slide" hint="Foto profil + nama diambil dari tab Profil."><input className={inputCls} value={p.crewTitle ?? ''} placeholder="BPMates" onChange={(e) => set('crewTitle', e.target.value)} /></Field>
        </div>
      </Card>
    </div>
  )
}
