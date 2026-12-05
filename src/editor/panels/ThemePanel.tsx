import { Btn, Card, Hint } from '../ui'
import { PhotoButton } from '../PhotoPicker'
import { useProject } from '../../store'
import { removeAsset } from '../../lib/assets'
import { AssetImg } from '../../present/kit'
import type { ThemeSettings } from '../../types'

type Key = 'logo' | 'coverPhoto' | 'closingPhoto'
const SLOTS: { key: Key; title: string; hint: string; aspect: number }[] = [
  { key: 'logo', title: 'Logo', hint: 'Tampil di pojok slide pembuka.', aspect: 1 },
  { key: 'coverPhoto', title: 'Foto sampul', hint: 'Dipajang di bingkai mainan pada slide pembuka.', aspect: 0.83 },
  { key: 'closingPhoto', title: 'Foto penutup', hint: 'Foto kebersamaan untuk slide penutup.', aspect: 0.84 },
]

export function ThemePanel() {
  const { project: p, commit } = useProject()
  const set = (k: Key, v: string | undefined) => commit((x) => ({ ...x, theme: { ...x.theme, [k]: v } as ThemeSettings }))
  return (
    <Card title="Aset tema">
      <Hint>Aset disimpan sebagai file terpisah (bukan Base64 di dalam data proyek) dan ikut tersinkron ke cloud.</Hint>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {SLOTS.map((s) => {
          const id = p.theme[s.key]
          return (
            <div key={s.key} className="rounded-2xl border-2 border-iw-wood/20 bg-white/70 p-3">
              <h4 className="font-display font-bold">{s.title}</h4>
              <p className="mb-2 text-xs text-iw-night/60">{s.hint}</p>
              <div className="mb-3 grid h-40 place-items-center overflow-hidden rounded-xl border-2 border-dashed border-iw-wood/30 bg-iw-paper/60">
                {id ? <AssetImg id={id} style={{ width: '100%', height: '100%', objectFit: s.key === 'logo' ? 'contain' : 'cover' }} /> : <span className="text-sm text-iw-night/50">Belum ada</span>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <PhotoButton aspect={s.aspect} onSaved={(n) => { void removeAsset(id); set(s.key, n) }}>{id ? 'Ganti' : 'Unggah'}</PhotoButton>
                {id && <Btn small onClick={() => { void removeAsset(id); set(s.key, undefined) }}>Hapus</Btn>}
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
