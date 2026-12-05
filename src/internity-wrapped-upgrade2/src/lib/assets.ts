import { useEffect, useState } from 'react'
import { deleteAsset, getAsset, putAsset } from './db'
import { uid } from './ids'

const cache = new Map<string, string>()

export function useAssetUrl(id?: string): string | undefined {
  const [url, setUrl] = useState<string | undefined>(id ? cache.get(id) : undefined)
  useEffect(() => {
    if (!id) { setUrl(undefined); return }
    const hit = cache.get(id)
    if (hit) { setUrl(hit); return }
    let alive = true
    getAsset(id).then((a) => {
      if (!alive || !a) return
      const u = URL.createObjectURL(a.blob)
      cache.set(id, u)
      setUrl(u)
    })
    return () => { alive = false }
  }, [id])
  return url
}

export async function saveImageBlob(blob: Blob): Promise<string> {
  const id = uid()
  await putAsset(id, blob)
  return id
}
export async function removeAsset(id?: string) {
  if (!id) return
  const u = cache.get(id)
  if (u) URL.revokeObjectURL(u)
  cache.delete(id)
  await deleteAsset(id)
}
export function dropAssetCache(id: string) {
  const u = cache.get(id)
  if (u) URL.revokeObjectURL(u)
  cache.delete(id)
}

export function assetIds(p: { profiles: { photo?: string }[]; categories: { images: string[] }[]; audio?: { assetId: string; cover?: string }[]; theme: { logo?: string; coverPhoto?: string; closingPhoto?: string } }): string[] {
  const s = new Set<string>()
  p.profiles.forEach((x) => x.photo && s.add(x.photo))
  p.categories.forEach((c) => c.images.forEach((i) => s.add(i)))
  p.audio?.forEach((a) => { s.add(a.assetId); if (a.cover) s.add(a.cover) })
  ;[p.theme.logo, p.theme.coverPhoto, p.theme.closingPhoto].forEach((x) => x && s.add(x))
  return [...s]
}
