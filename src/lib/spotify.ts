export type SpotifyKind = 'track' | 'playlist' | 'album' | 'episode'
export interface ParsedSpotify { kind: SpotifyKind; id: string; uri: string; url: string }

interface EmbedEvent { data: { isPaused: boolean; isBuffering: boolean; duration: number; position: number } }
export interface EmbedController {
  play(): void
  pause(): void
  togglePlay(): void
  loadUri(uri: string): void
  destroy(): void
  addListener(event: 'playback_update' | 'ready', cb: (e: EmbedEvent) => void): void
}
export interface IFrameAPI {
  createController(el: HTMLElement, opts: { uri: string; width?: string | number; height?: string | number }, cb: (c: EmbedController) => void): void
}
declare global {
  interface Window { onSpotifyIframeApiReady?: (api: IFrameAPI) => void; __spotifyApi?: IFrameAPI }
}

/** Terima link open.spotify.com (termasuk /intl-xx/ dan ?si=...) atau URI spotify:track:ID. */
export function parseSpotify(input: string): ParsedSpotify | null {
  const s = input.trim()
  const m = s.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|playlist|album|episode)\/([A-Za-z0-9]{10,30})/) ?? s.match(/^spotify:(track|playlist|album|episode):([A-Za-z0-9]{10,30})$/)
  if (!m) return null
  const kind = m[1] as SpotifyKind
  return { kind, id: m[2], uri: `spotify:${kind}:${m[2]}`, url: `https://open.spotify.com/${kind}/${m[2]}` }
}

let apiPromise: Promise<IFrameAPI> | null = null
export function loadSpotifyApi(): Promise<IFrameAPI> {
  if (window.__spotifyApi) return Promise.resolve(window.__spotifyApi)
  if (!apiPromise) {
    apiPromise = new Promise<IFrameAPI>((resolve, reject) => {
      window.onSpotifyIframeApiReady = (api) => { window.__spotifyApi = api; resolve(api) }
      const s = document.createElement('script')
      s.src = 'https://open.spotify.com/embed/iframe-api/v1'
      s.async = true
      s.onerror = () => { apiPromise = null; reject(new Error('Gagal memuat Spotify')) }
      document.body.appendChild(s)
    })
  }
  return apiPromise
}

/** Judul lagu dari oEmbed Spotify (opsional; kalau gagal, pengguna isi manual). */
export async function fetchSpotifyTitle(url: string): Promise<string> {
  try {
    const r = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`)
    if (!r.ok) return ''
    const j = (await r.json()) as { title?: string }
    return j.title ?? ''
  } catch { return '' }
}
