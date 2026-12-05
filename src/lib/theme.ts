import type { AccentId } from '../types'

export const ACCENTS: Record<AccentId, { main: string; deep: string; soft: string; label: string }> = {
  sunset: { main: '#F28C62', deep: '#C95F38', soft: '#FBD0BC', label: 'Sunset' },
  amber: { main: '#F6B45F', deep: '#C98524', soft: '#FCE3B9', label: 'Amber' },
  sky: { main: '#78BCEB', deep: '#3E86BD', soft: '#CBE6F8', label: 'Langit' },
  green: { main: '#239B68', deep: '#146B45', soft: '#B7E3CF', label: 'Hijau mainan' },
  pink: { main: '#EFA6A3', deep: '#C46C69', soft: '#F9D6D4', label: 'Pink' },
}
export const PALETTE = ['#F28C62', '#78BCEB', '#F6B45F', '#239B68', '#EFA6A3', '#243D78']
export const FD = 'var(--font-display)'
