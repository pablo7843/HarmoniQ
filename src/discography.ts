import { https, parseTracks, type Track } from './itunes.ts'

export type Album = {
  id: number
  title: string
  artist: string
  artistId?: number
  art: string
  year: string
  genre: string
  single: boolean
  /** Cuántas canciones dice Apple que tiene; puede haber menos con fragmento. */
  songs: number
  url: string
}
export type Artist = { name: string; genre: string; url: string; albums: Album[] }

type Row = Record<string, unknown>

function rows(body: unknown): Row[] {
  const results = (body as { results?: Row[] } | null)?.results
  if (!Array.isArray(results)) throw new Error('Respuesta de iTunes no reconocida')
  return results
}

const text = (value: unknown) => (typeof value === 'string' ? value : '')

function toAlbum(row: Row): Album[] {
  const url = https(row.collectionViewUrl)
  const name = text(row.collectionName)
  if (row.wrapperType !== 'collection' || typeof row.collectionId !== 'number' || !name || !url) return []
  return [
    {
      id: row.collectionId,
      // Apple marca los sencillos en el propio nombre.
      title: name.replace(/ - (Single|EP)$/, ''),
      single: / - (Single|EP)$/.test(name),
      artist: text(row.artistName),
      ...(typeof row.artistId === 'number' && { artistId: row.artistId }),
      art: https(row.artworkUrl100),
      year: text(row.releaseDate).slice(0, 4),
      genre: text(row.primaryGenreName),
      songs: Number(row.trackCount) || 0,
      url,
    },
  ]
}

/** `null`: Apple no conoce ese artista en esa tienda. */
export function parseArtist(body: unknown): Artist | null {
  const all = rows(body)
  const artist = all.find((row) => row.wrapperType === 'artist')
  if (!artist) return null
  // De un disco repetido se queda la versión sin censurar y, entre iguales, la más completa.
  const clean = (row: Row) => Number(row.collectionExplicitness === 'cleaned')
  const best = new Map<string, Album>()
  for (const row of all.toSorted((a, b) => clean(a) - clean(b) || Number(b.trackCount) - Number(a.trackCount)))
    for (const album of toAlbum(row)) {
      const key = `${album.single}|${album.title.toLowerCase()}`
      if (!best.has(key)) best.set(key, album)
    }
  return {
    name: text(artist.artistName),
    genre: text(artist.primaryGenreName),
    url: https(artist.artistLinkUrl),
    albums: [...best.values()].sort((a, b) => b.year.localeCompare(a.year)),
  }
}

export function parseAlbum(body: unknown): { album: Album; tracks: Track[] } | null {
  const [album] = rows(body).flatMap(toAlbum)
  return album ? { album, tracks: parseTracks(body) } : null
}

async function lookup(id: string, entity: 'album' | 'song', country: string, signal: AbortSignal): Promise<unknown> {
  // 200 es el máximo de Apple: a un artista con más discos le faltarán algunos.
  const query = new URLSearchParams({ id, entity, country, limit: '200' })
  const response = await fetch(`https://itunes.apple.com/lookup?${query}`, { signal })
  if (!response.ok) throw new Error(`iTunes respondió ${response.status}`)
  return response.json()
}

export const loadArtist = async (id: string, country: string, signal: AbortSignal) => parseArtist(await lookup(id, 'album', country, signal))
export const loadAlbum = async (id: string, country: string, signal: AbortSignal) => parseAlbum(await lookup(id, 'song', country, signal))
