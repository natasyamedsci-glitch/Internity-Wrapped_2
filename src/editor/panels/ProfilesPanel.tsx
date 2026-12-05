import { useState } from 'react'
import { Plus, Trash2, UserPlus } from 'lucide-react'
import { Btn, Card, Field, Hint, inputCls } from '../ui'
import { PhotoButton } from '../PhotoPicker'
import { useProject } from '../../store'
import { uid } from '../../lib/ids'
import { removeAsset } from '../../lib/assets'
import { Avatar } from '../../present/kit'
import type { Profile } from '../../types'

export function ProfilesPanel() {
  const { project: p, commit } = useProject()
  const [bulk, setBulk] = useState('')
  const upd = (id: string, patch: Partial<Profile>) => commit((x) => ({ ...x, profiles: x.profiles.map((q) => (q.id === id ? { ...q, ...patch } : q)) }))
  const add = (names: string[]) => commit((x) => ({ ...x, profiles: [...x.profiles, ...names.map((name) => ({ id: uid(), name, role: '' }))] }))
  const del = (pr: Profile) => {
    if (!confirm(`Hapus profil "${pr.name}"? Profil ini juga akan dilepas dari semua kategori.`)) return
    void removeAsset(pr.photo)
    commit((x) => ({
      ...x,
      profiles: x.profiles.filter((q) => q.id !== pr.id),
      categories: x.categories.map((c) => ({ ...c, entries: c.entries.filter((e) => e.profileId !== pr.id), memberIds: c.memberIds.filter((m) => m !== pr.id) })),
    }))
  }
  return (
    <div className="grid gap-5">
      <Card title={`Profil intern (${p.profiles.length})`} right={<Btn variant="primary" small onClick={() => add(['Profil baru'])}><Plus size={16} />Tambah profil</Btn>}>
        {!p.profiles.length && <Hint>Belum ada profil. Tambahkan satu per satu, atau tempel banyak nama sekaligus di bawah.</Hint>}
        <ul className="grid gap-3 md:grid-cols-2">
          {p.profiles.map((pr) => (
            <li key={pr.id} className="flex items-center gap-3 rounded-2xl border-2 border-iw-wood/20 bg-white/70 p-3">
              <div className="overflow-hidden rounded-2xl border-4 border-iw-paper shadow"><Avatar profile={pr} size={72} radius="14px" /></div>
              <div className="grid min-w-0 flex-1 gap-1.5">
                <input aria-label="Nama" className={inputCls} value={pr.name} onChange={(e) => upd(pr.id, { name: e.target.value })} />
                <input aria-label="Peran / divisi" className={inputCls} placeholder="Peran / divisi" value={pr.role} onChange={(e) => upd(pr.id, { role: e.target.value })} />
                <div className="flex flex-wrap gap-1.5">
                  <PhotoButton aspect={1} onSaved={(id) => { void removeAsset(pr.photo); upd(pr.id, { photo: id }) }}>{pr.photo ? 'Ganti foto' : 'Unggah foto'}</PhotoButton>
                  {pr.photo && <Btn small onClick={() => { void removeAsset(pr.photo); upd(pr.id, { photo: undefined }) }}>Hapus foto</Btn>}
                  <Btn small variant="danger" onClick={() => del(pr)} aria-label={`Hapus ${pr.name}`}><Trash2 size={15} /></Btn>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Tambah banyak sekaligus">
        <Field label="Satu nama per baris">
          <textarea className={inputCls} rows={4} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={'Nama Satu\nNama Dua'} />
        </Field>
        <Btn className="mt-3" variant="green" disabled={!bulk.trim()} onClick={() => { add(bulk.split('\n').map((s) => s.trim()).filter(Boolean)); setBulk('') }}><UserPlus size={16} />Tambahkan</Btn>
      </Card>
    </div>
  )
}
