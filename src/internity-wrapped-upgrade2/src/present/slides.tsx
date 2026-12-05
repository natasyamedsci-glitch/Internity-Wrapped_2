import type { CSSProperties, ReactNode } from 'react'
import type { Category, Profile, Project } from '../types'
import { ACCENTS, FD } from '../lib/theme'
import { clamp, hash } from '../lib/ids'
import { AnimatedNumber, Avatar, AssetImg, Chip, EmptyState, In, Nameplate, PaperNote, Star, Sticker, ToyFrame, ToyScreenFrame, WarmSpotlight, Tape, pick } from './kit'
import type { SlideModel } from './buildSlides'

interface SP { project: Project; cat: Category; portrait: boolean; pm: Map<string, Profile> }
type Accent = (typeof ACCENTS)['sunset']

function Shell({ portrait, children, gap = 28 }: { portrait: boolean; children: ReactNode; gap?: number }) {
  return (
    <div style={{ position: 'absolute', inset: 0, padding: portrait ? '110px 60px 150px' : '80px 110px 120px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap }}>
      {children}
    </div>
  )
}
const Title = ({ cat, A, tilt = -2, size = 40 }: { cat: Category; A: Accent; tilt?: number; size?: number }) => (
  <In><Sticker size={size} tilt={tilt} color={A.main}>{cat.title}</Sticker></In>
)

/* ───────── hero_winner ───────── */
function HeroWinner({ project, cat, portrait, pm }: SP) {
  const A = ACCENTS[project.theme.accent]
  const e = cat.entries[0]
  const p = e ? pm.get(e.profileId) : undefined
  if (!p) return <Shell portrait={portrait}><Title cat={cat} A={A} /><EmptyState text="Belum ada pemenang dipilih untuk kategori ini." /></Shell>
  const pw = portrait ? 540 : 480
  const ph = portrait ? 620 : 580
  const ns = pick(p.name.length, [[9, 100], [14, 80], [20, 62], [28, 48]], 38) * (portrait ? 0.9 : 1)
  return (
    <Shell portrait={portrait}>
      <WarmSpotlight size={portrait ? 1200 : 1400} y={portrait ? '46%' : '50%'} />
      <div style={{ display: 'flex', flexDirection: portrait ? 'column' : 'row', alignItems: 'center', gap: portrait ? 34 : 100, position: 'relative' }}>
        <In y={90}>
          <div style={{ position: 'relative' }}>
            <ToyFrame w={pw} h={ph} accent={A.main} tilt={-3}><Avatar fill profile={p} radius="0" /></ToyFrame>
            <Star size={70} style={{ top: -30, right: -26 }} />
            <Star size={44} color="#78BCEB" style={{ bottom: 50, left: -34 }} />
            <Star size={34} color="#EFA6A3" style={{ top: 120, left: -40 }} />
          </div>
        </In>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: portrait ? 'center' : 'flex-start', gap: 24, maxWidth: portrait ? 780 : 640, textAlign: portrait ? 'center' : 'left' }}>
          <Title cat={cat} A={A} />
          <In d={0.15}><Nameplate size={ns} tilt={1.5}>{p.name}</Nameplate></In>
          {p.role && <In d={0.25}><Chip size={portrait ? 30 : 32}>{p.role}</Chip></In>}
          {e.note && <In d={0.35}><PaperNote size={e.note.length > 120 ? 28 : 34} tilt={-1}>{e.note}</PaperNote></In>}
          {e.score && <In d={0.45}><Sticker size={42} tilt={3} color="#F6B45F">{e.score}</Sticker></In>}
        </div>
      </div>
    </Shell>
  )
}

/* ───────── top_ranking ───────── */
function Podium({ items, portrait, s, A }: { items: { rank: number; p: Profile; score: string }[]; portrait: boolean; s: number; A: Accent }) {
  const sizes = [portrait ? 250 : 290, portrait ? 200 : 230, portrait ? 180 : 205].map((x) => x * s)
  const heights = [portrait ? 150 : 170, portrait ? 112 : 124, portrait ? 84 : 88].map((x) => x * s)
  const tones = [['#FFD58A', '#F6B45F'], ['#BFE2F8', '#78BCEB'], ['#F9CFCD', '#EFA6A3']]
  const order = items.length >= 3 ? [1, 0, 2] : items.length === 2 ? [1, 0] : [0]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: (portrait ? 16 : 26) * s }}>
        {order.map((i) => {
          const it = items[i]
          return (
            <In key={it.rank} d={0.2 + (2 - i) * 0.18} y={90}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: sizes[i] + 24 * s }}>
                <div style={{ position: 'relative' }}>
                  <ToyFrame w={sizes[i]} h={sizes[i] * 1.08} radius={30 * s} pad={12 * s} accent={tones[i][1]} tilt={i === 0 ? -2 : i === 1 ? 2.5 : -1.5}><Avatar fill profile={it.p} radius="0" /></ToyFrame>
                  {i === 0 && <Star size={64 * s} style={{ top: -34 * s, right: -22 * s }} />}
                </div>
                <div style={{ marginTop: 14 * s }}><Chip size={(i === 0 ? 32 : 26) * s}>{it.p.name}</Chip></div>
                {it.score && <div style={{ marginTop: 6 * s, fontFamily: FD, fontWeight: 600, fontSize: 24 * s, color: '#FFF2DC', textShadow: '0 3px 0 rgba(23,38,79,.6)' }}>{it.score}</div>}
                <div style={{ marginTop: 10 * s, width: '100%', height: heights[i], borderRadius: `${18 * s}px ${18 * s}px 0 0`, background: `linear-gradient(180deg, ${tones[i][0]}, ${tones[i][1]})`, boxShadow: 'inset 0 6px 0 rgba(255,255,255,.5), inset 0 -10px 0 rgba(0,0,0,.14)', display: 'grid', placeItems: 'center', fontFamily: FD, fontWeight: 700, fontSize: heights[i] * 0.72, color: '#fff', textShadow: `0 5px 0 ${A.deep}88` }}>{it.rank}</div>
              </div>
            </In>
          )
        })}
      </div>
      <div className="iw-wood" style={{ width: '112%', height: 26 * s, borderRadius: 10, boxShadow: '0 18px 26px rgba(23,38,79,.4), inset 0 3px 0 rgba(255,255,255,.3)' }} />
    </div>
  )
}

function RankList({ items, portrait, cols, availH, width }: { items: { rank: number; p: Profile; score: string }[]; portrait: boolean; cols: number; availH: number; width: number }) {
  const rowH = portrait ? 84 : 76
  const gap = 10
  const rows = Math.ceil(items.length / cols)
  const scroll = rows * rowH + (rows - 1) * gap + 36 > availH
  return (
    <div style={{ width }}>
      <div className="iw-paper iw-scroll" tabIndex={0} aria-label={`Daftar peringkat, ${items.length} entri`} style={{ width, maxHeight: availH, overflowY: scroll ? 'auto' : 'hidden', padding: 18, borderRadius: 30, boxShadow: '0 6px 0 rgba(154,96,69,.4), 0 26px 40px rgba(23,38,79,.35)', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: rowH, alignContent: 'start', gap, fontFamily: 'var(--font-body)' }}>
        {items.map((it, i) => (
          <In key={it.rank} d={0.5 + Math.min(i, 12) * 0.05} y={20}>
            <div style={{ height: rowH, display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px 0 8px', borderRadius: rowH / 2, background: i % 2 ? 'rgba(255,255,255,.55)' : 'rgba(246,180,95,.28)' }}>
              <span style={{ minWidth: rowH * 0.7, textAlign: 'center', fontFamily: FD, fontWeight: 700, fontSize: rowH * 0.5, color: '#C95F38' }}>{it.rank}</span>
              <Avatar profile={it.p} size={rowH - 14} />
              <span style={{ flex: 1, fontWeight: 700, fontSize: portrait ? 28 : 26, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.p.name}</span>
              {it.score && <span style={{ fontWeight: 700, fontSize: 22, color: '#243D78' }}>{it.score}</span>}
            </div>
          </In>
        ))}
      </div>
      {scroll && <div style={{ marginTop: 12, textAlign: 'center' }}><Chip size={22}>↓ Gulir untuk melihat semua ({items.length + 3})</Chip></div>}
    </div>
  )
}

function TopRanking({ project, cat, portrait, pm }: SP) {
  const A = ACCENTS[project.theme.accent]
  const limit = cat.showAll === false ? clamp(cat.topN || 3, 1, 200) : cat.entries.length
  const list = cat.entries.slice(0, limit).map((e, i) => ({ rank: i + 1, p: pm.get(e.profileId), score: e.score })).filter((x): x is { rank: number; p: Profile; score: string } => !!x.p)
  if (!list.length) return <Shell portrait={portrait}><Title cat={cat} A={A} /><EmptyState text="Belum ada peringkat. Tambahkan profil ke kategori ini di editor." /></Shell>
  const podium = list.slice(0, 3)
  const rest = list.slice(3)
  const cols = portrait ? 1 : rest.length > 6 ? 2 : 1
  const s = portrait ? (rest.length ? 0.9 : 1.15) : cols === 2 ? 0.74 : 1
  const listW = portrait ? 780 : cols === 1 ? 460 : 720
  return (
    <Shell portrait={portrait} gap={portrait ? 26 : 30}>
      <Title cat={cat} A={A} />
      <div style={{ display: 'flex', flexDirection: portrait ? 'column' : 'row', alignItems: portrait ? 'center' : 'flex-end', gap: portrait ? 36 : 56 }}>
        <Podium items={podium} portrait={portrait} s={s} A={A} />
        {rest.length > 0 && <RankList items={rest} portrait={portrait} cols={cols} availH={portrait ? 620 : 520} width={listW} />}
      </div>
    </Shell>
  )
}

/* ───────── sticker_board ───────── */
function StickerBoard({ project, cat, portrait, pm }: SP) {
  const A = ACCENTS[project.theme.accent]
  type Item = { key: string; img?: string; p?: Profile; label: string }
  const all: Item[] = [
    ...cat.images.map((id, i) => ({ key: `i${id}`, img: id, label: cat.title ? `${cat.title} #${i + 1}` : '' })),
    ...cat.entries.map((e, i) => ({ key: `p${i}${e.profileId}`, p: pm.get(e.profileId), label: e.note || pm.get(e.profileId)?.name || '' })).filter((x) => x.p),
  ]
  const items = all.slice(0, 12)
  const BW = portrait ? 780 : 1380
  const BH = portrait ? 900 : 600
  const cols = portrait ? (items.length > 6 ? 3 : 2) : items.length <= 3 ? Math.max(items.length, 1) : items.length <= 8 ? 4 : 6
  const rows = Math.max(1, Math.ceil(items.length / cols))
  const pad = 36
  const cw = (BW - pad * 2) / cols
  const ch = (BH - pad * 2) / rows
  const h = Math.min(ch * 0.94, (cw * 0.94) / 0.86)
  const w = h * 0.86
  return (
    <Shell portrait={portrait} gap={0}>
      <div style={{ position: 'relative', width: BW, height: BH + 20, marginTop: 30 }}>
        <div style={{ position: 'absolute', top: -34, left: -18, zIndex: 3 }}><Title cat={cat} A={A} tilt={-4} size={44} /></div>
        <Star size={80} style={{ top: -50, right: 30, zIndex: 3 }} />
        <Star size={46} color="#EFA6A3" style={{ bottom: -10, left: 30, zIndex: 3 }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: 34, padding: 16, background: 'linear-gradient(145deg,#C98A5E,#8E5740)', boxShadow: '0 34px 60px rgba(23,38,79,.45), inset 0 5px 0 rgba(255,255,255,.3)' }}>
          <div style={{ width: '100%', height: '100%', borderRadius: 22, background: 'radial-gradient(circle at 25% 20%, #F3D9AE, #E4BF8C)', boxShadow: 'inset 0 8px 24px rgba(80,40,10,.4)', position: 'relative', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: '1fr', padding: pad - 16 }}>
            {!items.length && <div style={{ gridColumn: '1/-1', display: 'grid', placeItems: 'center' }}><EmptyState text="Belum ada foto atau profil di papan ini." /></div>}
            {items.map((it, i) => {
              const rot = (hash(it.key) % 11) - 5
              return (
                <div key={it.key} style={{ display: 'grid', placeItems: 'center' }}>
                  <In d={0.15 + i * 0.07} y={50}>
                    <div className="iw-paper" style={{ position: 'relative', width: w, height: h, padding: w * 0.07, paddingBottom: h * 0.2, borderRadius: 8, transform: `rotate(${rot}deg)`, boxShadow: '0 5px 0 rgba(154,96,69,.35), 0 18px 26px rgba(23,38,79,.4)' }}>
                      <Tape w={w * 0.4} tilt={rot > 0 ? -6 : 6} style={{ top: -w * 0.06, left: '30%' }} />
                      <div style={{ width: '100%', height: '100%', overflow: 'hidden', borderRadius: 4, background: '#fff' }}>
                        {it.img ? <AssetImg id={it.img} style={{ width: '100%', height: '100%' }} /> : <Avatar fill profile={it.p} radius="0" />}
                      </div>
                      <div style={{ position: 'absolute', left: 6, right: 6, bottom: h * 0.035, textAlign: 'center', fontFamily: FD, fontWeight: 600, fontSize: clamp(h * 0.085, 14, 28), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#17264F' }}>{it.label}</div>
                    </div>
                  </In>
                </div>
              )
            })}
          </div>
        </div>
        {all.length > 12 && <div style={{ position: 'absolute', right: -10, bottom: -26, zIndex: 3 }}><Sticker size={34} tilt={5} color="#78BCEB">+{all.length - 12}</Sticker></div>}
      </div>
    </Shell>
  )
}

/* ───────── team_spotlight ───────── */
function TeamSpotlight({ project, cat, portrait, pm }: SP) {
  const A = ACCENTS[project.theme.accent]
  const members = cat.memberIds.map((id) => pm.get(id)).filter((x): x is Profile => !!x)
  const perRow = portrait ? 3 : members.length > 6 ? Math.ceil(members.length / 2) : Math.max(members.length, 1)
  const rows: Profile[][] = []
  for (let i = 0; i < members.length; i += perRow) rows.push(members.slice(i, i + perRow))
  const maxW = portrait ? 780 : 1360
  const availH = portrait ? 800 : 400
  const size = Math.min(250, maxW / perRow - 40, (availH / Math.max(rows.length, 1)) - 80)
  const tones = [A.main, '#78BCEB', '#F6B45F', '#239B68', '#EFA6A3']
  const name = cat.teamName || cat.title
  return (
    <Shell portrait={portrait} gap={portrait ? 30 : 26}>
      <WarmSpotlight size={portrait ? 1100 : 1500} y="55%" opacity={0.4} />
      {cat.teamName && <Title cat={cat} A={A} tilt={-2} size={34} />}
      <In d={0.05}><Nameplate size={pick(name.length, [[12, 92], [20, 70], [30, 52]], 40) * (portrait ? 0.85 : 1)} tilt={-1}>{name}</Nameplate></In>
      {!members.length && <EmptyState text="Belum ada anggota tim. Pilih anggota di editor." />}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, position: 'relative' }}>
        {rows.map((r, ri) => (
          <div key={ri} style={{ display: 'flex', gap: 26, alignItems: 'flex-end', justifyContent: 'center' }}>
            {r.map((m, i) => {
              const mid = (r.length - 1) / 2
              const sz = size * (1 - Math.abs(i - mid) * 0.06)
              return (
                <In key={m.id} d={0.2 + (ri * perRow + i) * 0.09} y={70}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                    <ToyFrame w={sz} h={sz} radius={sz / 2} pad={sz * 0.06} accent={tones[(ri * perRow + i) % tones.length]} tilt={(i % 2 ? 1 : -1) * 2}><Avatar fill profile={m} radius="0" /></ToyFrame>
                    <Chip size={clamp(sz * 0.13, 20, 30)}>{m.name}</Chip>
                  </div>
                </In>
              )
            })}
          </div>
        ))}
      </div>
      {cat.body && <In d={0.7}><PaperNote size={cat.body.length > 110 ? 26 : 32} tilt={1} maxW={portrait ? 760 : 900}>{cat.body}</PaperNote></In>}
    </Shell>
  )
}

/* ───────── memory_card ───────── */
function MemoryCard({ project, cat, portrait, pm }: SP) {
  const A = ACCENTS[project.theme.accent]
  const e = cat.entries[0]
  const p = e ? pm.get(e.profileId) : undefined
  const img = cat.images[0]
  const text = cat.type === 'quote' ? cat.quote : cat.body
  const by = cat.type === 'quote' ? cat.quoteBy || p?.name || '' : ''
  const hasPhoto = !!img || !!p
  if (!text && !hasPhoto) return <Shell portrait={portrait}><Title cat={cat} A={A} /><EmptyState text="Belum ada isi untuk kartu kenangan ini." /></Shell>
  const fs = pick(text.length, [[70, 62], [140, 50], [240, 40], [380, 32]], 26) * (portrait ? 0.86 : 1)
  const pw = portrait ? 520 : 470
  const ph = pw * 1.18
  return (
    <Shell portrait={portrait} gap={portrait ? 34 : 0}>
      <WarmSpotlight size={1200} y="52%" opacity={0.35} />
      <div style={{ display: 'flex', flexDirection: portrait ? 'column' : 'row', alignItems: 'center', gap: portrait ? 30 : 80, position: 'relative' }}>
        {hasPhoto && (
          <In y={80}>
            <div className="iw-paper" style={{ position: 'relative', width: pw, height: ph, padding: 24, paddingBottom: 90, borderRadius: 10, transform: 'rotate(-5deg)', boxShadow: '0 8px 0 rgba(154,96,69,.35), 0 34px 50px rgba(23,38,79,.45)' }}>
              <Tape w={170} tilt={-6} style={{ top: -26, left: '34%' }} />
              <div style={{ width: '100%', height: '100%', overflow: 'hidden', borderRadius: 4 }}>{img ? <AssetImg id={img} style={{ width: '100%', height: '100%' }} /> : <Avatar fill profile={p} radius="0" />}</div>
              <div style={{ position: 'absolute', left: 14, right: 14, bottom: 22, textAlign: 'center', fontFamily: FD, fontWeight: 600, fontSize: 38, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{by || p?.name || cat.title}</div>
            </div>
          </In>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: portrait ? 'center' : 'flex-start', gap: 26, maxWidth: portrait ? 780 : 660 }}>
          <Title cat={cat} A={A} tilt={2} />
          {text && (
            <In d={0.2}>
              <div className="iw-paper" style={{ position: 'relative', padding: `${fs * 0.9}px ${fs * 1.1}px`, borderRadius: 30, transform: 'rotate(1.5deg)', boxShadow: '0 8px 0 rgba(154,96,69,.35), 0 30px 44px rgba(23,38,79,.4)', maxHeight: portrait ? 640 : 560, overflow: 'hidden' }}>
                <Tape w={130} tilt={4} style={{ top: -22, right: 60 }} />
                {cat.type === 'quote' && <span style={{ position: 'absolute', top: -fs * 0.2, left: fs * 0.3, fontFamily: FD, fontWeight: 700, fontSize: fs * 3, lineHeight: 1, color: A.main }}>“</span>}
                <p style={{ margin: 0, paddingTop: cat.type === 'quote' ? fs * 0.7 : 0, fontFamily: FD, fontWeight: 500, fontSize: fs, lineHeight: 1.25, color: '#17264F', whiteSpace: 'pre-wrap' }}>{text}</p>
                {by && !hasPhoto && <p style={{ margin: `${fs * 0.5}px 0 0`, fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: fs * 0.55, color: A.deep }}>— {by}</p>}
              </div>
            </In>
          )}
        </div>
      </div>
    </Shell>
  )
}

/* ───────── big_number ───────── */
function BigNumber({ project, cat, portrait }: SP) {
  const A = ACCENTS[project.theme.accent]
  const v = cat.statValue.trim()
  if (!v) return <Shell portrait={portrait}><Title cat={cat} A={A} /><EmptyState text="Belum ada angka untuk statistik ini." /></Shell>
  const cw = portrait ? 780 : 1180
  const chh = portrait ? 900 : 660
  const base = pick(v.length, [[3, 330], [5, 270], [7, 210], [10, 160]], 120) * (portrait ? 0.78 : 1)
  const glow: CSSProperties = { color: '#FFF2DC', textShadow: '0 0 30px #78BCEB, 0 0 90px #5BB0FF, 0 8px 0 rgba(10,20,60,.55)' }
  return (
    <Shell portrait={portrait} gap={0}>
      <div style={{ position: 'relative', marginTop: 20 }}>
        <div style={{ position: 'absolute', top: -36, left: '50%', transform: 'translateX(-50%)', zIndex: 4, whiteSpace: 'nowrap' }}><Title cat={cat} A={A} tilt={-2} /></div>
        <In y={60}>
          <ToyScreenFrame w={cw} h={chh}>
            <div style={{ textAlign: 'center', padding: '0 36px', position: 'relative' }}>
              <AnimatedNumber value={v} style={{ ...glow, fontFamily: FD, fontWeight: 700, fontSize: base, lineHeight: 1 }} />
              {cat.statLabel && <div style={{ marginTop: 18, fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: pick(cat.statLabel.length, [[24, 46], [48, 38]], 30) * (portrait ? 0.85 : 1), color: '#CFE8FF', textShadow: '0 0 24px #5BB0FF' }}>{cat.statLabel}</div>}
            </div>
          </ToyScreenFrame>
        </In>
      </div>
    </Shell>
  )
}

/* ───────── crew: semua BPMates ───────── */
function CrewSlide({ project, portrait }: { project: Project; portrait: boolean }) {
  const A = ACCENTS[project.theme.accent]
  const crew = project.profiles
  const n = crew.length
  const W = portrait ? 780 : 1380
  const maxH = portrait ? 980 : 520
  const gap = 22
  let best = { cols: portrait ? 4 : 7, size: 0 }
  for (let cols = 2; cols <= 12; cols++) {
    const size = Math.min((W - (cols - 1) * gap) / cols, 260)
    const rows = Math.ceil(n / cols)
    if (rows * (size * 1.3) + (rows - 1) * gap <= maxH && size > best.size) best = { cols, size }
  }
  const scrollMode = best.size === 0
  const cols = best.cols
  const cw = scrollMode ? Math.min((W - (cols - 1) * gap) / cols, 200) : best.size
  const rows = Math.ceil(n / cols)
  const scroll = rows * (cw * 1.3) + (rows - 1) * gap > maxH
  return (
    <Shell portrait={portrait} gap={portrait ? 26 : 22}>
      <In><Sticker size={portrait ? 44 : 52} tilt={-2} color={A.main}>{project.crewTitle || 'BPMates'}</Sticker></In>
      <In d={0.1}><Chip size={portrait ? 28 : 32}>{[project.orgName, `${n} orang`].filter(Boolean).join(' • ')}</Chip></In>
      <div className="iw-scroll" tabIndex={scroll ? 0 : -1} aria-label="Daftar BPMates" style={{ width: W, maxHeight: maxH, overflowY: scroll ? 'auto' : 'hidden', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap, padding: '14px 6px 20px' }}>
        {crew.map((m, i) => (
          <In key={m.id} d={Math.min(i, 24) * 0.04} y={40}>
            <div style={{ width: cw, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <ToyFrame w={cw} h={cw} radius={cw * 0.22} pad={Math.max(6, cw * 0.05)} accent={[A.main, '#78BCEB', '#F6B45F', '#239B68', '#EFA6A3'][i % 5]} tilt={(i % 2 ? 1 : -1) * 2}><Avatar fill profile={m} radius="0" /></ToyFrame>
              <Chip size={clamp(cw * 0.12, 15, 28)}>{m.name}</Chip>
            </div>
          </In>
        ))}
      </div>
    </Shell>
  )
}

/* ───────── cover & outro ───────── */
function HangingSign({ children, portrait, w }: { children: ReactNode; portrait: boolean; w?: number }) {
  return (
    <div style={{ position: 'relative', marginTop: 90 }}>
      {[0.16, 0.84].map((x) => <div key={x} style={{ position: 'absolute', left: `${x * 100}%`, top: -140, width: 10, height: 150, background: 'repeating-linear-gradient(180deg,#D8B070 0 10px,#B58A4C 10px 18px)', borderRadius: 5 }} />)}
      <div className="iw-wood" style={{ width: w ?? (portrait ? 780 : 1100), padding: portrait ? '60px 40px' : '66px 60px', borderRadius: 44, textAlign: 'center', boxShadow: 'inset 0 6px 0 rgba(255,255,255,.3), inset 0 -10px 0 rgba(0,0,0,.22), 0 36px 60px rgba(23,38,79,.5)', border: '8px solid #6F4430' }}>
        {children}
      </div>
    </div>
  )
}
const signText: CSSProperties = { fontFamily: FD, fontWeight: 700, color: '#FFF2DC', lineHeight: 1.02, textShadow: '0 7px 0 rgba(50,25,12,.6), 0 0 40px rgba(246,180,95,.4)' }

function Cover({ project, portrait }: { project: Project; portrait: boolean }) {
  const A = ACCENTS[project.theme.accent]
  const t = project.title || 'Internity Wrapped'
  const fs = pick(t.length, [[14, 150], [22, 112], [34, 84]], 64) * (portrait ? 0.78 : 1)
  const crew = project.profiles.slice(0, 8)
  return (
    <Shell portrait={portrait} gap={portrait ? 30 : 36}>
      <WarmSpotlight size={1500} y="45%" opacity={0.35} />
      {project.theme.logo && <div style={{ position: 'absolute', top: portrait ? 70 : 54, left: portrait ? 56 : 90 }}><In><div className="iw-paper" style={{ width: 120, height: 120, borderRadius: 32, padding: 12, boxShadow: '0 8px 0 rgba(154,96,69,.35), 0 18px 26px rgba(23,38,79,.4)' }}><AssetImg id={project.theme.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /></div></In></div>}
      <div style={{ display: 'flex', flexDirection: portrait ? 'column' : 'row', alignItems: 'center', gap: portrait ? 40 : 60 }}>
        {project.theme.coverPhoto && <In y={70}><ToyFrame w={portrait ? 420 : 380} h={portrait ? 420 : 460} accent={A.main} tilt={-5} radius={34}><AssetImg id={project.theme.coverPhoto} style={{ width: '100%', height: '100%' }} /></ToyFrame></In>}
        <In y={-20}>
          <HangingSign portrait={portrait} w={project.theme.coverPhoto && !portrait ? 800 : undefined}>
            <div style={{ ...signText, fontSize: fs }}>{t}</div>
            {project.subtitle && <div style={{ marginTop: 24 }}><Chip size={portrait ? 30 : 36}>{project.subtitle}</Chip></div>}
          </HangingSign>
        </In>
      </div>
      <In d={0.25}><Nameplate size={portrait ? 34 : 38} tone="green">{[project.orgName, project.period].filter(Boolean).join('  •  ') || 'Wrapped'}</Nameplate></In>
      {crew.length > 0 && (
        <In d={0.4}>
          <div style={{ display: 'flex', paddingLeft: 24 }}>
            {crew.map((c, i) => <div key={c.id} style={{ marginLeft: -24, border: '6px solid #FFF8EC', borderRadius: '50%', boxShadow: '0 8px 14px rgba(23,38,79,.35)', transform: `translateY(${i % 2 ? 8 : 0}px)` }}><Avatar profile={c} size={portrait ? 84 : 96} /></div>)}
            {project.profiles.length > crew.length && <div style={{ marginLeft: -24, width: 96, height: 96, borderRadius: '50%', border: '6px solid #FFF8EC', background: '#243D78', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: FD, fontWeight: 700, fontSize: 34 }}>+{project.profiles.length - crew.length}</div>}
          </div>
        </In>
      )}
    </Shell>
  )
}

function Outro({ project, portrait, pm }: { project: Project; portrait: boolean; pm: Map<string, Profile> }) {
  const A = ACCENTS[project.theme.accent]
  const msg = project.closingMessage || 'Terima kasih'
  const fs = pick(msg.length, [[30, 92], [60, 70], [100, 54]], 42) * (portrait ? 0.78 : 1)
  const crew = [...pm.values()].slice(0, portrait ? 6 : 8)
  return (
    <Shell portrait={portrait} gap={portrait ? 40 : 44}>
      <WarmSpotlight size={1500} y="50%" opacity={0.4} />
      <div style={{ display: 'flex', flexDirection: portrait ? 'column' : 'row', alignItems: 'center', gap: 56 }}>
        {project.theme.closingPhoto && <In y={70}><ToyFrame w={portrait ? 440 : 400} h={portrait ? 360 : 430} accent={A.main} tilt={4} radius={34}><AssetImg id={project.theme.closingPhoto} style={{ width: '100%', height: '100%' }} /></ToyFrame></In>}
        <In y={-20}>
          <HangingSign portrait={portrait} w={project.theme.closingPhoto && !portrait ? 800 : portrait ? 780 : 1000}>
            <div style={{ ...signText, fontSize: fs }}>{msg}</div>
            {project.orgName && <div style={{ marginTop: 26 }}><Chip size={34}>{project.orgName}</Chip></div>}
          </HangingSign>
        </In>
      </div>
      {crew.length > 0 && (
        <div style={{ display: 'flex', gap: portrait ? 10 : 18, flexWrap: 'wrap', justifyContent: 'center', maxWidth: portrait ? 800 : 1300 }}>
          {crew.map((c, i) => (
            <In key={c.id} d={0.3 + i * 0.07} y={50}>
              <div className="iw-paper" style={{ padding: 10, paddingBottom: 30, borderRadius: 6, transform: `rotate(${(i % 2 ? 1 : -1) * (3 + (i % 3))}deg)`, boxShadow: '0 5px 0 rgba(154,96,69,.35), 0 16px 22px rgba(23,38,79,.4)', textAlign: 'center' }}>
                <Avatar profile={c} size={portrait ? 108 : 124} radius="3px" />
                <div style={{ marginTop: 6, fontFamily: FD, fontWeight: 600, fontSize: 22, maxWidth: portrait ? 108 : 124, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</div>
              </div>
            </In>
          ))}
        </div>
      )}
    </Shell>
  )
}

export function SlideView({ slide, project, portrait }: { slide: SlideModel; project: Project; portrait: boolean }) {
  const pm = new Map(project.profiles.map((p) => [p.id, p]))
  if (slide.kind === 'cover') return <Cover project={project} portrait={portrait} />
  if (slide.kind === 'crew') return <CrewSlide project={project} portrait={portrait} />
  if (slide.kind === 'outro') return <Outro project={project} portrait={portrait} pm={pm} />
  const cat = slide.category as Category
  const sp: SP = { project, cat, portrait, pm }
  switch (cat.template) {
    case 'hero_winner': return <HeroWinner {...sp} />
    case 'top_ranking': return <TopRanking {...sp} />
    case 'sticker_board': return <StickerBoard {...sp} />
    case 'team_spotlight': return <TeamSpotlight {...sp} />
    case 'memory_card': return <MemoryCard {...sp} />
    case 'big_number': return <BigNumber {...sp} />
  }
}
