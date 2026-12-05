import JSZip from 'jszip'
import { toPng } from 'html-to-image'
import type { Project } from '../types'
import { assetIds } from './assets'
import { getAsset, putAsset } from './db'
import { normalizeProject } from './defaults'
import { uid } from './ids'

export function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'wrapped'

export async function waitImages(node: HTMLElement, ms = 3500) {
  const imgs = [...node.querySelectorAll('img')].filter((i) => !i.complete)
  await Promise.race([Promise.all(imgs.map((i) => new Promise((r) => { i.onload = i.onerror = () => r(null) }))), new Promise((r) => setTimeout(r, ms))])
}

export async function nodeToPng(node: HTMLElement, width: number, height: number): Promise<string> {
  const o = { width, height, pixelRatio: 1 }
  try { return await toPng(node, o) } catch { return await toPng(node, { ...o, fontEmbedCSS: '' }) }
}

export async function zipFrames(frames: { name: string; dataUrl: string }[]): Promise<Blob> {
  const z = new JSZip()
  frames.forEach((f) => z.file(f.name, f.dataUrl.split(',')[1], { base64: true }))
  return z.generateAsync({ type: 'blob' })
}

const ext = (t: string) => {
  if (t.includes('png')) return 'png'
  if (t.includes('jpeg')) return 'jpg'
  if (t.includes('webp')) return 'webp'
  if (t.includes('mpeg')) return 'mp3'
  if (t.includes('mp4') || t.includes('m4a') || t.includes('aac')) return 'm4a'
  if (t.includes('wav')) return 'wav'
  if (t.includes('ogg')) return 'ogg'
  if (t.includes('flac')) return 'flac'
  if (t.includes('webm')) return 'webm'
  return 'bin'
}

export async function exportBundle(p: Project): Promise<Blob> {
  const z = new JSZip()
  z.file('project.json', JSON.stringify(p, null, 2))
  const manifest: Record<string, string> = {}
  for (const id of assetIds(p)) {
    const a = await getAsset(id)
    if (!a) continue
    const name = `${id}.${ext(a.type)}`
    manifest[id] = name
    z.file(`assets/${name}`, a.blob)
  }
  z.file('assets.json', JSON.stringify(manifest))
  return z.generateAsync({ type: 'blob' })
}

export async function importBundle(file: File): Promise<Project> {
  const z = await JSZip.loadAsync(file)
  const pj = z.file('project.json')
  if (!pj) throw new Error('File tidak berisi project.json')
  const raw = JSON.parse(await pj.async('string')) as Project
  const manifest = JSON.parse((await z.file('assets.json')?.async('string')) ?? '{}') as Record<string, string>
  for (const [id, name] of Object.entries(manifest)) {
    const f = z.file(`assets/${name}`)
    if (f) await putAsset(id, await f.async('blob'))
  }
  return normalizeProject({ ...raw, id: uid(), title: `${raw.title} (impor)`, updatedAt: Date.now() })
}
