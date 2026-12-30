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
