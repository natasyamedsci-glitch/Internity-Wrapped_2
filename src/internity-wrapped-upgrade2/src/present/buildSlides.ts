import type { Category, Project, RevealId } from '../types'

export interface SlideModel {
  id: string
  kind: 'cover' | 'crew' | 'category' | 'outro'
  title: string
  reveal: RevealId
  mood: 'golden' | 'night'
  category?: Category
}

export const hasCrewSlide = (p: Project): boolean => p.showCrewSlide !== false && p.profiles.length > 0

/** Indeks slide kategori pertama (cover = 0, lalu slide BPMates bila ada). */
export const categoryOffset = (p: Project): number => (hasCrewSlide(p) ? 2 : 1)

export function buildSlides(p: Project): SlideModel[] {
  const slides: SlideModel[] = [{ id: 'cover', kind: 'cover', title: p.title || 'Cover', reveal: 'toy_box', mood: 'golden' }]
  if (hasCrewSlide(p)) slides.push({ id: 'crew', kind: 'crew', title: p.crewTitle || 'BPMates', reveal: 'confetti', mood: 'golden' })
  p.categories.forEach((c) => slides.push({ id: c.id, kind: 'category', title: c.title, reveal: c.reveal, category: c, mood: c.template === 'big_number' ? 'night' : 'golden' }))
  slides.push({ id: 'outro', kind: 'outro', title: 'Penutup', reveal: 'curtain', mood: 'golden' })
  return slides
}
