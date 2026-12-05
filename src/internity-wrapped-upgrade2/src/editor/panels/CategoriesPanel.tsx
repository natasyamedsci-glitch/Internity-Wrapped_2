import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react'
import { Btn, Card, Field, Hint, inputCls } from '../ui'
import { PhotoButton } from '../PhotoPicker'
import { useProject } from '../../store'
import { DEFAULT_TEMPLATE, REVEAL_LABELS, TEMPLATE_LABELS, TYPE_LABELS, createCategory } from '../../lib/defaults'
import { removeAsset } from '../../lib/assets'
import { AssetImg } from '../../present/kit'
import { categoryOffset } from '../../present/buildSlides'
import type { Category, CategoryType, Profile, RankEntry, RevealId, TemplateId } from '../../types'

const move = <T,>(a: T[], i: number, d: number): T[] => {
  const j = i + d
  if (j < 0 || j >= a.length) return a
  const c = [...a]
  ;[c[i], c[j]] = [c[j], c[i]]
  return c
}

function ProfileSelect({ value, profiles, onChange }: { value: string; profiles: Profile[]; onChange: (id: string) => void }) {
  return (
    <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} aria-label="Profil">
      <option value="">— pilih profil —</option>
      {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
    </select>
  )
}

function Entries({ cat, profiles, upd, max = 99, withScore = true }: { cat: Category; profiles: Profile[]; upd: (patch: Partial<Category>) => void; max?: number; withScore?: boolean }) {
  const set = (i: number, patch: Partial<RankEntry>) => upd({ entries: cat.entries.map((e, k) => (k === i ? { ...e, ...patch } : e)) })
  const used = new Set(cat.entries.map((e) => e.profileId))
  return (
    <div className="grid gap-2">
      {!profiles.length && <Hint>Tambahkan profil dulu di tab Profil.</Hint>}
      {cat.entries.map((e, i) => (
        <div key={i} className="grid grid-cols-[2rem_1fr_auto] items-start gap-2 rounded-2xl bg-white/60 p-2 md:grid-cols-[2rem_1.2fr_.8fr_1.4fr_auto]">
          <span className="grid h-8 place-items-center font-display text-lg font-bold text-iw-sunset">{i + 1}</span>
          <ProfileSelect value={e.profileId} profiles={profiles} onChange={(id) => set(i, { profileId: id })} />
          {withScore && <input className={`${inputCls} hidden md:block`} placeholder="Skor / poin" value={e.score} onChange={(ev) => set(i, { score: ev.target.value })} />}
          <input className={`${inputCls} hidden md:block`} placeholder="Catatan" value={e.note} onChange={(ev) => set(i, { note: ev.target.value })} />
          <div className="flex gap-1">
            {max > 1 && <><Btn small onClick={() => upd({ entries: move(cat.entries, i, -1) })} aria-label="Naik"><ArrowUp size={14} /></Btn><Btn small onClick={() => upd({ entries: move(cat.entries, i, 1) })} aria-label="Turun"><ArrowDown size={14} /></Btn></>}
            <Btn small variant="danger" onClick={() => upd({ entries: cat.entries.filter((_, k) => k !== i) })} aria-label="Hapus baris"><Trash2 size={14} /></Btn>
          </div>
          <div className="col-span-3 grid gap-2 md:hidden">
            {withScore && <input className={inputCls} placeholder="Skor / poin" value={e.score} onChange={(ev) => set(i, { score: ev.target.value })} />}
            <input className={inputCls} placeholder="Catatan" value={e.note} onChange={(ev) => set(i, { note: ev.target.value })} />
          </div>
        </div>
      ))}
      {cat.entries.length < max && (
        <Btn small className="justify-self-start" onClick={() => upd({ entries: [...cat.entries, { profileId: profiles.find((p) => !used.has(p.id))?.id ?? '', score: '', note: '' }] })}><Plus size={15} />Tambah baris</Btn>
      )}
    </div>
  )
}

function Images({ cat, upd, aspect }: { cat: Category; upd: (patch: Partial<Category>) => void; aspect: number }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {cat.images.map((id) => (
        <div key={id} className="relative h-24 w-20 overflow-hidden rounded-xl border-2 border-iw-wood/30">
          <AssetImg id={id} style={{ width: '100%', height: '100%' }} />
          <button type="button" aria-label="Hapus foto" className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-iw-night/80 text-white" onClick={() => { void removeAsset(id); upd({ images: cat.images.filter((x) => x !== id) }) }}><X size={14} /></button>
        </div>
      ))}
      <PhotoButton aspect={aspect} onSaved={(id) => upd({ images: [...cat.images, id] })}>Tambah foto</PhotoButton>
    </div>
  )
}

function CategoryForm({ cat, profiles, upd }: { cat: Category; profiles: Profile[]; upd: (patch: Partial<Category>) => void }) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Judul kategori" className="sm:col-span-2"><input className={inputCls} value={cat.title} onChange={(e) => upd({ title: e.target.value })} /></Field>
        <Field label="Jenis kategori">
          <select className={inputCls} value={cat.type} onChange={(e) => { const t = e.target.value as CategoryType; upd({ type: t, template: DEFAULT_TEMPLATE[t] }) }}>
            {(Object.keys(TYPE_LABELS) as CategoryType[]).map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
          </select>
        </Field>
        <Field label="Template slide">
          <select className={inputCls} value={cat.template} onChange={(e) => upd({ template: e.target.value as TemplateId })}>
            {(Object.keys(TEMPLATE_LABELS) as TemplateId[]).map((t) => <option key={t} value={t}>{TEMPLATE_LABELS[t]}</option>)}
          </select>
        </Field>
        <Field label="Gaya reveal" hint={cat.reveal === 'spotlight' ? (cat.type === 'ranking' || cat.type === 'single_winner' ? 'Judul tampil dulu, lalu spotlight berputar menyorot kandidat dan berhenti di pemenang (entri #1), kemudian sisa leaderboard muncul. Tombol “berikutnya” melewati animasi.' : 'Undian spotlight hanya untuk ranking / pemenang tunggal. Untuk jenis ini yang tampil: judul dulu → isi.') : cat.reveal === 'title_card' ? 'Judul tampil dulu, lalu isi kategori dibuka dengan efek lingkaran.' : undefined}>
          <select className={inputCls} value={cat.reveal} onChange={(e) => upd({ reveal: e.target.value as RevealId })}>
            {(Object.keys(REVEAL_LABELS) as RevealId[]).map((r) => <option key={r} value={r}>{REVEAL_LABELS[r]}</option>)}
          </select>
        </Field>
        {(cat.type === 'ranking' || cat.template === 'top_ranking') && (
          <div className="sm:col-span-2 grid gap-3 rounded-2xl bg-white/60 p-3 sm:grid-cols-2 sm:items-end">
            <label className="flex items-center gap-2 font-display text-[15px] font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-[#F28C62]" checked={cat.showAll !== false} onChange={(e) => upd({ showAll: e.target.checked })} />
              Tampilkan semua entri (daftar bisa di-scroll)
            </label>
            {cat.showAll === false ? (
              <Field label="Batasi sampai peringkat" hint={`Tampil ${Math.min(cat.topN, cat.entries.length)} dari ${cat.entries.length} entri.`}>
                <input type="number" min={1} max={200} className={inputCls} value={cat.topN} onChange={(e) => upd({ topN: Math.max(1, Math.min(200, +e.target.value || 1)) })} />
              </Field>
            ) : <p className="text-sm text-iw-night/60">Semua {cat.entries.length} entri ditampilkan: 3 teratas di podium, sisanya di daftar yang bisa di-scroll.</p>}
          </div>
        )}
      </div>

      {cat.type === 'ranking' && <Entries cat={cat} profiles={profiles} upd={upd} />}
      {cat.type === 'single_winner' && (
        <>
          <Field label="Pemenang"><ProfileSelect value={cat.entries[0]?.profileId ?? ''} profiles={profiles} onChange={(id) => upd({ entries: [{ profileId: id, score: cat.entries[0]?.score ?? '', note: cat.entries[0]?.note ?? '' }] })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Skor / label (opsional)"><input className={inputCls} value={cat.entries[0]?.score ?? ''} onChange={(e) => upd({ entries: [{ profileId: cat.entries[0]?.profileId ?? '', note: cat.entries[0]?.note ?? '', score: e.target.value }] })} /></Field>
            <Field label="Catatan"><input className={inputCls} value={cat.entries[0]?.note ?? ''} onChange={(e) => upd({ entries: [{ profileId: cat.entries[0]?.profileId ?? '', score: cat.entries[0]?.score ?? '', note: e.target.value }] })} /></Field>
          </div>
        </>
      )}
      {cat.type === 'team' && (
        <>
          <Field label="Nama tim"><input className={inputCls} value={cat.teamName} onChange={(e) => upd({ teamName: e.target.value })} /></Field>
          <div>
            <span className="mb-1 block font-display text-[15px] font-semibold text-iw-deep">Anggota</span>
            <div className="flex flex-wrap gap-2">
              {profiles.map((p) => {
                const on = cat.memberIds.includes(p.id)
                return <button key={p.id} type="button" aria-pressed={on} onClick={() => upd({ memberIds: on ? cat.memberIds.filter((m) => m !== p.id) : [...cat.memberIds, p.id] })} className={`iw-btn rounded-full border-2 px-3 py-1 font-display text-sm font-semibold ${on ? 'border-iw-green bg-iw-green text-white' : 'border-iw-wood/25 bg-white/70'}`}>{p.name}</button>
              })}
              {!profiles.length && <Hint>Tambahkan profil dulu di tab Profil.</Hint>}
            </div>
          </div>
          <Field label="Catatan tim"><textarea className={inputCls} rows={2} value={cat.body} onChange={(e) => upd({ body: e.target.value })} /></Field>
        </>
      )}
      {cat.type === 'statistic' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Angka" hint="Contoh: 1.280 · 98% · Rp 5 jt"><input className={inputCls} value={cat.statValue} onChange={(e) => upd({ statValue: e.target.value })} /></Field>
          <Field label="Keterangan"><input className={inputCls} value={cat.statLabel} onChange={(e) => upd({ statLabel: e.target.value })} /></Field>
        </div>
      )}
      {cat.type === 'quote' && (
        <>
          <Field label="Kutipan"><textarea className={inputCls} rows={3} value={cat.quote} onChange={(e) => upd({ quote: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Dikatakan oleh"><input className={inputCls} value={cat.quoteBy} onChange={(e) => upd({ quoteBy: e.target.value })} /></Field>
            <Field label="Foto dari profil (opsional)"><ProfileSelect value={cat.entries[0]?.profileId ?? ''} profiles={profiles} onChange={(id) => upd({ entries: id ? [{ profileId: id, score: '', note: '' }] : [] })} /></Field>
          </div>
          <Images cat={cat} upd={upd} aspect={0.85} />
        </>
      )}
      {cat.type === 'photo_collage' && (
        <>
          <Images cat={cat} upd={upd} aspect={0.86} />
          <Entries cat={cat} profiles={profiles} upd={upd} withScore={false} />
        </>
      )}
      {cat.type === 'custom' && (
        <>
          <Field label="Isi"><textarea className={inputCls} rows={4} value={cat.body} onChange={(e) => upd({ body: e.target.value })} /></Field>
          <Field label="Foto dari profil (opsional)"><ProfileSelect value={cat.entries[0]?.profileId ?? ''} profiles={profiles} onChange={(id) => upd({ entries: id ? [{ profileId: id, score: '', note: '' }] : [] })} /></Field>
          <Images cat={cat} upd={upd} aspect={0.85} />
        </>
      )}
    </div>
  )
}

export function CategoriesPanel({ onSelect }: { onSelect?: (index: number) => void }) {
  const { project: p, commit } = useProject()
  const [sel, setSel] = useState<string | null>(p.categories[0]?.id ?? null)
  const [newType, setNewType] = useState<CategoryType>('ranking')
  const cat = p.categories.find((c) => c.id === sel) ?? p.categories[0]
  const upd = (patch: Partial<Category>) => cat && commit((x) => ({ ...x, categories: x.categories.map((c) => (c.id === cat.id ? { ...c, ...patch } : c)) }))
  const del = (c: Category) => {
    if (!confirm(`Hapus kategori "${c.title}"?`)) return
    c.images.forEach((i) => void removeAsset(i))
    commit((x) => ({ ...x, categories: x.categories.filter((k) => k.id !== c.id) }))
    setSel(null)
  }
  const pickCat = (id: string, i: number) => { setSel(id); onSelect?.(categoryOffset(p) + i) }
  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
      <Card title="Kategori" className="self-start">
        <ul className="grid gap-2">
          {p.categories.map((c, i) => (
            <li key={c.id} className={`flex items-center gap-1 rounded-2xl border-2 p-1.5 ${cat?.id === c.id ? 'border-iw-sunset bg-white' : 'border-transparent bg-white/50'}`}>
              <button type="button" className="min-w-0 flex-1 truncate px-2 py-1 text-left font-display font-semibold" onClick={() => pickCat(c.id, i)}>{c.title || '(tanpa judul)'}<span className="block text-xs font-normal text-iw-night/55">{TYPE_LABELS[c.type]}</span></button>
              <Btn small onClick={() => commit((x) => ({ ...x, categories: move(x.categories, i, -1) }))} aria-label="Naik"><ArrowUp size={14} /></Btn>
              <Btn small onClick={() => commit((x) => ({ ...x, categories: move(x.categories, i, 1) }))} aria-label="Turun"><ArrowDown size={14} /></Btn>
            </li>
          ))}
        </ul>
        {!p.categories.length && <Hint>Belum ada kategori. Pilih jenis lalu tambah.</Hint>}
        <div className="mt-4 grid gap-2">
          <select aria-label="Jenis kategori baru" className={inputCls} value={newType} onChange={(e) => setNewType(e.target.value as CategoryType)}>
            {(Object.keys(TYPE_LABELS) as CategoryType[]).map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
          </select>
          <Btn variant="primary" onClick={() => { const c = createCategory(newType, p.defaultReveal); commit((x) => ({ ...x, categories: [...x.categories, c] })); setSel(c.id); onSelect?.(categoryOffset(p) + p.categories.length) }}><Plus size={16} />Tambah kategori</Btn>
        </div>
      </Card>
      {cat ? (
        <Card title="Detail kategori" right={<Btn small variant="danger" onClick={() => del(cat)}><Trash2 size={14} />Hapus</Btn>}>
          <CategoryForm key={cat.id} cat={cat} profiles={p.profiles} upd={upd} />
        </Card>
      ) : <Hint>Pilih atau tambah kategori untuk mulai mengedit.</Hint>}
    </div>
  )
}
