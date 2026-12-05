import type { Category, Project, RevealId } from '../types'

export interface SlideModel {
  id: string
  kind: 'cover' | 'category' | 'outro'
  title: string
  reveal: RevealId
  mood: 'golden' | 'night'
  category?: Category
}

export function buildSlides(p: Project): SlideModel[] {
  return [
    { id: 'cover', kind: 'cover', title: p.title || 'Cover', reveal: 'toy_box', mood: 'golden' },
    ...p.categories.map<SlideModel>((c) => ({
      id: c.id, kind: 'category', title: c.title, reveal: c.reveal, category: c,
      mood: c.template === 'big_number' ? 'night' : 'golden',
    })),
    { id: 'outro', kind: 'outro', title: 'Penutup', reveal: 'curtain', mood: 'golden' },
  ]
}
