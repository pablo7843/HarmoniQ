export type Track = {
  id: number
  title: string
  artist: string
  album: string
  art: string
  preview: string
  url: string
}

type Result = Partial<Record<'trackName' | 'artistName' | 'collectionName' | 'artworkUrl100' | 'previewUrl' | 'trackViewUrl', unknown>> & {
  trackId?: unknown
}

const https = (value: unknown) => (typeof value === 'string' && value.startsWith('https://') ? value : '')

/** La respuesta es de fuera: solo pasan las canciones con fragmento y con enlace a Apple. */
export function parseTracks(body: unknown): Track[] {
  const results = (body as { results?: Result[] } | null)?.results
  if (!Array.isArray(results)) throw new Error('Respuesta de iTunes no reconocida')
  return results.flatMap((r) => {
    const preview = https(r.previewUrl)
    const url = https(r.trackViewUrl)
    if (typeof r.trackId !== 'number' || typeof r.trackName !== 'string' || !preview || !url) return []
    return {
      id: r.trackId,
      title: r.trackName,
      artist: String(r.artistName ?? ''),
      album: String(r.collectionName ?? ''),
      art: https(r.artworkUrl100).replace('100x100bb', '200x200bb'),
      preview,
      url,
    }
  })
}

// Apple admite unas 20 búsquedas por minuto e IP: se busca al enviar, no en cada tecla.
export async function searchTracks(term: string, country: string, signal: AbortSignal) {
  const query = new URLSearchParams({ term, country, media: 'music', entity: 'song', limit: '25' })
  const response = await fetch(`https://itunes.apple.com/search?${query}`, { signal })
  if (!response.ok) throw new Error(`iTunes respondió ${response.status}`)
  return parseTracks(await response.json())
}

/** Las canciones de un enlace compartido, en su orden. Las que Apple ya no tenga faltan. */
export async function lookupTracks(ids: number[], country: string, signal: AbortSignal) {
  const query = new URLSearchParams({ id: ids.join(','), country })
  const response = await fetch(`https://itunes.apple.com/lookup?${query}`, { signal })
  if (!response.ok) throw new Error(`iTunes respondió ${response.status}`)
  const found = new Map(parseTracks(await response.json()).map((track) => [track.id, track]))
  return ids.flatMap((id) => found.get(id) ?? [])
}

type Label = { label?: unknown }
type Entry = Partial<Record<'im:name' | 'im:artist' | 'im:collection' | 'im:image' | 'id' | 'link', unknown>>

const text = (value: unknown) => String((value as Label | undefined)?.label ?? '')
const list = (value: unknown) => (Array.isArray(value) ? value : value ? [value] : [])

/** Los éxitos vienen en otro formato que las búsquedas, pero traen lo mismo. */
export function parseChart(body: unknown): Track[] {
  const feed = (body as { feed?: { entry?: unknown } } | null)?.feed
  if (!feed) throw new Error('Lista de éxitos no reconocida')
  return list(feed.entry).flatMap((entry: Entry) => {
    const id = Number((entry.id as { attributes?: Record<string, unknown> } | undefined)?.attributes?.['im:id'])
    const links = list(entry.link) as { attributes?: { rel?: unknown; href?: unknown } }[]
    const preview = https(links.find((link) => link.attributes?.rel === 'enclosure')?.attributes?.href)
    const url = https(text(entry.id))
    const title = text(entry['im:name'])
    if (!Number.isSafeInteger(id) || !title || !preview || !url) return []
    return {
      id,
      title,
      artist: text(entry['im:artist']),
      album: text((entry['im:collection'] as Entry | undefined)?.['im:name']),
      art: https(text(list(entry['im:image']).at(-1))).replace('170x170bb', '200x200bb'),
      preview,
      url,
    }
  })
}

export async function topTracks(country: string, signal: AbortSignal) {
  const response = await fetch(`https://itunes.apple.com/${country.toLowerCase()}/rss/topsongs/limit=20/json`, { signal })
  if (!response.ok) throw new Error(`iTunes respondió ${response.status}`)
  return parseChart(await response.json())
}
