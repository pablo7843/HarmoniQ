import type { Track } from './itunes.ts'

export type Playlist = { id: string; name: string; tracks: Track[] }

export const MAX_NAME = 60
export const MAX_TRACKS = 200

export type Action =
  | { type: 'create'; id: string; name: string; tracks?: Track[] }
  | { type: 'rename'; id: string; name: string }
  | { type: 'delete'; id: string }
  | { type: 'add'; id: string; track: Track }
  | { type: 'remove'; id: string; trackId: number }
  | { type: 'move'; id: string; trackId: number; delta: -1 | 1 }

const clean = (name: string) => name.trim().slice(0, MAX_NAME)
const unique = (tracks: Track[]) => [...new Map(tracks.map((t) => [t.id, t])).values()].slice(0, MAX_TRACKS)

export function playlistsReducer(lists: Playlist[], action: Action): Playlist[] {
  if (action.type === 'create') {
    const name = clean(action.name)
    return name ? [...lists, { id: action.id, name, tracks: unique(action.tracks ?? []) }] : lists
  }
  if (action.type === 'delete') return lists.filter((list) => list.id !== action.id)
  return lists.map((list) => {
    if (list.id !== action.id) return list
    switch (action.type) {
      case 'rename':
        return { ...list, name: clean(action.name) || list.name }
      case 'add':
        return { ...list, tracks: unique([...list.tracks, action.track]) }
      case 'remove':
        return { ...list, tracks: list.tracks.filter((t) => t.id !== action.trackId) }
      case 'move': {
        const from = list.tracks.findIndex((t) => t.id === action.trackId)
        const to = from + action.delta
        if (from < 0 || to < 0 || to >= list.tracks.length) return list
        const tracks = [...list.tracks]
        ;[tracks[from], tracks[to]] = [tracks[to], tracks[from]]
        return { ...list, tracks }
      }
    }
  })
}

const isHttps = (value: unknown) => typeof value === 'string' && value.startsWith('https://')

function isTrack(value: unknown): value is Track {
  const t = value as Track | null
  return (
    typeof t?.id === 'number' &&
    [t.title, t.artist, t.album, t.art].every((text) => typeof text === 'string') &&
    isHttps(t.preview) &&
    isHttps(t.url)
  )
}

/** Lo guardado puede estar tocado o ser de otra versión. `null`: no se entiende. */
export function parsePlaylists(raw: string | null): Playlist[] | null {
  if (raw === null) return []
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return null
    return data.flatMap((list: Playlist) =>
      typeof list?.id === 'string' && typeof list.name === 'string' && Array.isArray(list.tracks)
        ? [{ id: list.id, name: list.name, tracks: list.tracks.filter(isTrack) }]
        : [],
    )
  } catch {
    return null
  }
}

// El enlace solo lleva nombre e identificadores: las canciones se piden a Apple,
// así nadie puede colar direcciones propias en la lista de otro.
export function shareQuery(list: Playlist, country: string) {
  return new URLSearchParams({ n: list.name, c: country, ids: list.tracks.map((t) => t.id).join('.') }).toString()
}

export function parseShare(params: URLSearchParams) {
  const name = clean(params.get('n') ?? '')
  const country = params.get('c') ?? ''
  const ids = params.get('ids') ?? ''
  if (!name || !/^[A-Z]{2}$/.test(country) || !/^\d{1,15}(\.\d{1,15})*$/.test(ids)) return null
  const list = [...new Set(ids.split('.').map(Number))]
  return list.length <= MAX_TRACKS ? { name, country, ids: list } : null
}
