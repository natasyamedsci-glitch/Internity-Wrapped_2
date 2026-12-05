import type { Category, CategoryType, Project, RevealId, TemplateId } from '../types'
import { uid } from './ids'

export const TYPE_LABELS: Record<CategoryType, string> = {
  ranking: 'Ranking', single_winner: 'Pemenang tunggal', team: 'Tim', statistic: 'Statistik',
  quote: 'Kutipan', photo_collage: 'Kolase foto', custom: 'Kustom',
}
export const TEMPLATE_LABELS: Record<TemplateId, string> = {
  hero_winner: 'Hero winner', top_ranking: 'Top ranking', sticker_board: 'Sticker board',
  team_spotlight: 'Team spotlight', memory_card: 'Memory card', big_number: 'Big number',
}
export const REVEAL_LABELS: Record<RevealId, string> = {
  toy_box: 'Toy box', curtain: 'Tirai', card_flip: 'Card flip', bounce: 'Bounce', slide: 'Slide',
}
export const DEFAULT_TEMPLATE: Record<CategoryType, TemplateId> = {
  ranking: 'top_ranking', single_winner: 'hero_winner', team: 'team_spotlight',
  statistic: 'big_number', quote: 'memory_card', photo_collage: 'sticker_board', custom: 'memory_card',
}

export function createCategory(type: CategoryType, reveal: RevealId = 'bounce', title = ''): Category {
  return {
    id: uid(), title: title || TYPE_LABELS[type], type, template: DEFAULT_TEMPLATE[type], reveal,
    topN: 5, entries: [], teamName: '', memberIds: [], statValue: '', statLabel: '',
    quote: '', quoteBy: '', body: '', images: [],
  }
}

export function createProject(title = 'Internity Wrapped'): Project {
  const now = Date.now()
  return {
    id: uid(), title, subtitle: 'Rekap perjalanan internship', period: '', orgName: 'BPM FF UI',
    closingMessage: 'Terima kasih sudah menjadi bagian dari cerita ini', theme: { accent: 'sunset' },
    defaultReveal: 'bounce', autoAdvanceSec: 0, profiles: [], categories: [], music: [], audio: [], musicLoop: false, createdAt: now, updatedAt: now,
  }
}

/** Menambal field yang hilang (data lama / dari cloud) supaya aman dirender. */
export function normalizeProject(raw: Partial<Project> & { id: string }): Project {
  const base = createProject()
  const cats = (raw.categories ?? []).map((c) => ({ ...createCategory(c.type ?? 'custom'), ...c }))
  return {
    ...base, ...raw,
    theme: { ...base.theme, ...(raw.theme ?? {}) },
    profiles: (raw.profiles ?? []).map((p) => ({ ...p, role: p.role ?? '' })),
    categories: cats,
    music: raw.music ?? [],
    audio: raw.audio ?? [],
  }
}

/** Proyek contoh – hanya dibuat saat pengguna menekan tombol "Coba proyek contoh". */
export function sampleProject(): Project {
  const p = createProject('Internity Wrapped')
  p.subtitle = 'Contoh data — ganti dengan data kalian'
  p.period = 'Periode Contoh'
  p.autoAdvanceSec = 0
  const names: [string, string][] = [
    ['Aira', 'Divisi Acara'], ['Bima', 'Divisi Media'], ['Citra', 'Divisi Riset'], ['Dimas', 'Divisi Acara'],
    ['Eka', 'Divisi Humas'], ['Fajar', 'Divisi Media'], ['Gita', 'Divisi Riset'], ['Hana', 'Divisi Humas'],
    ['Indra', 'Divisi Acara'], ['Jelita', 'Divisi Media'],
  ]
  p.profiles = names.map(([name, role]) => ({ id: uid(), name, role }))
  const id = (i: number) => p.profiles[i].id
  const win = { ...createCategory('single_winner', 'toy_box', 'Intern Paling Rajin'), entries: [{ profileId: id(2), score: '', note: 'Datang paling awal dan pulang paling akhir, hampir setiap hari.' }] }
  const top = { ...createCategory('ranking', 'curtain', 'Top 7 Kontributor'), topN: 7, entries: [4, 0, 7, 1, 5, 3, 9].map((i, k) => ({ profileId: id(i), score: `${96 - k * 6} poin`, note: '' })) }
  const team = { ...createCategory('team', 'card_flip', 'Tim Acara Terbaik'), teamName: 'Divisi Acara', memberIds: [id(0), id(3), id(8), id(1), id(6)], body: 'Tiga acara besar tanpa satu pun mic mati.' }
  const stat = { ...createCategory('statistic', 'bounce', 'Total Rapat'), statValue: '1.280', statLabel: 'menit rapat dilewati bersama' }
  const quote = { ...createCategory('quote', 'slide', 'Kata Mereka'), quote: 'Kerja bareng kalian bikin hari Senin terasa jauh lebih pendek.', quoteBy: 'Hana', entries: [{ profileId: id(7), score: '', note: '' }] }
  const board = { ...createCategory('photo_collage', 'toy_box', 'Papan Kenangan'), entries: [0, 1, 2, 3, 4, 5].map((i) => ({ profileId: id(i), score: '', note: 'BPMates' })) }
  p.categories = [win, top, team, stat, quote, board]
  return p
}
