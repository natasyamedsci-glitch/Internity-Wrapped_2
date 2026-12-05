export type AccentId = 'sunset' | 'amber' | 'sky' | 'green' | 'pink'
export type CategoryType = 'ranking' | 'single_winner' | 'team' | 'statistic' | 'quote' | 'photo_collage' | 'custom'
export type TemplateId = 'hero_winner' | 'top_ranking' | 'sticker_board' | 'team_spotlight' | 'memory_card' | 'big_number'
export type RevealId = 'toy_box' | 'curtain' | 'card_flip' | 'bounce' | 'slide' | 'iris' | 'spin_zoom' | 'rocket' | 'confetti' | 'title_card' | 'spotlight'
export type SaveStatus = 'saving' | 'saved' | 'error'

export interface Profile { id: string; name: string; role: string; photo?: string }
export interface RankEntry { profileId: string; score: string; note: string }

export interface Category {
  id: string
  title: string
  type: CategoryType
  template: TemplateId
  reveal: RevealId
  topN: number
  /** true/undefined = tampilkan semua entri (daftar bisa di-scroll). false = batasi ke topN. */
  showAll?: boolean
  entries: RankEntry[]
  teamName: string
  memberIds: string[]
  statValue: string
  statLabel: string
  quote: string
  quoteBy: string
  body: string
  images: string[]
}

export interface ThemeSettings { accent: AccentId; logo?: string; coverPhoto?: string; closingPhoto?: string }

export interface MusicTrack { id: string; kind: 'track' | 'playlist' | 'album' | 'episode'; uri: string; url: string; title: string }

export interface AudioTrack { id: string; title: string; artist?: string; assetId: string; cover?: string; durationSec?: number; sizeBytes?: number }

export interface Project {
  id: string
  title: string
  subtitle: string
  period: string
  orgName: string
  closingMessage: string
  theme: ThemeSettings
  defaultReveal: RevealId
  autoAdvanceSec: number
  profiles: Profile[]
  categories: Category[]
  music?: MusicTrack[]
  audio?: AudioTrack[]
  musicMode?: 'off' | 'spotify' | 'audio'
  musicLoop?: boolean
  /** Slide perkenalan semua BPMates setelah cover. Default: nyala. */
  showCrewSlide?: boolean
  crewTitle?: string
  createdAt: number
  updatedAt: number
}

export interface StoredAsset { id: string; blob: Blob; type: string; createdAt: number }
export interface BackupRecord { key: string; projectId: string; at: number; project: Project }
