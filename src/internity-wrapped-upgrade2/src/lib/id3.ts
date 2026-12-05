/** Pembaca tag ID3v2.3/2.4 minimal: judul, artis, dan cover (APIC) dari file mp3. Gagal = kembalikan {}. */
export interface Id3Info { title?: string; artist?: string; cover?: Blob }

const syncsafe = (b: Uint8Array, o: number) => ((b[o] & 0x7f) << 21) | ((b[o + 1] & 0x7f) << 14) | ((b[o + 2] & 0x7f) << 7) | (b[o + 3] & 0x7f)
const u32 = (b: Uint8Array, o: number) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0

function decodeText(d: Uint8Array): string {
  const enc = d[0]
  const body = d.subarray(1)
  let label = 'iso-8859-1'
  if (enc === 1) label = body[0] === 0xfe && body[1] === 0xff ? 'utf-16be' : 'utf-16le'
  else if (enc === 2) label = 'utf-16be'
  else if (enc === 3) label = 'utf-8'
  return new TextDecoder(label).decode(body).split('\0')[0].trim()
}

function parseApic(d: Uint8Array): Blob | undefined {
  const enc = d[0]
  let i = 1
  let mime = ''
  while (i < d.length && d[i] !== 0) mime += String.fromCharCode(d[i++])
  i += 2 // null mime + picture type
  if (enc === 0 || enc === 3) { while (i < d.length && d[i] !== 0) i++; i += 1 }
  else { while (i + 1 < d.length && !(d[i] === 0 && d[i + 1] === 0)) i += 2; i += 2 }
  const img = d.subarray(i).slice()
  if (img.length < 64) return undefined
  if (img[0] === 0xff && img[1] === 0xd8) mime = 'image/jpeg'
  else if (img[0] === 0x89 && img[1] === 0x50) mime = 'image/png'
  else if (!mime.startsWith('image/')) mime = 'image/jpeg'
  return new Blob([img], { type: mime })
}

export async function readId3(file: Blob): Promise<Id3Info> {
  try {
    const head = new Uint8Array(await file.slice(0, 10).arrayBuffer())
    if (head[0] !== 0x49 || head[1] !== 0x44 || head[2] !== 0x33) return {}
    const ver = head[3]
    if (ver < 3 || ver > 4) return {}
    const size = syncsafe(head, 6)
    const buf = new Uint8Array(await file.slice(10, 10 + size).arrayBuffer())
    let off = 0
    if (head[5] & 0x40) off = ver === 4 ? syncsafe(buf, 0) : u32(buf, 0) + 4
    const out: Id3Info = {}
    while (off + 10 <= buf.length) {
      const id = String.fromCharCode(buf[off], buf[off + 1], buf[off + 2], buf[off + 3])
      if (!/^[A-Z0-9]{4}$/.test(id)) break
      const fsize = ver === 4 ? syncsafe(buf, off + 4) : u32(buf, off + 4)
      const start = off + 10
      const end = start + fsize
      if (fsize <= 0 || end > buf.length) break
      const d = buf.subarray(start, end)
      if (id === 'TIT2') out.title = decodeText(d)
      else if (id === 'TPE1') out.artist = decodeText(d)
      else if (id === 'APIC' && !out.cover) out.cover = parseApic(d)
      off = end
    }
    return out
  } catch { return {} }
}
