import type { SongRef, Track } from './itunes.ts'
import { storeOf } from './itunes.ts'
import { formatSongs, isTrack, parseSongs } from './playlists.ts'

/** 0 es la cara A y 1 la B. */
export type Side = 0 | 1
type Cover = { title: string; to: string; from: string; note: string; color: number }
export type Tape = Cover & { sides: [Track[], Track[]] }
export type Gift = Cover & { sides: [SongRef[], SongRef[]] }

export const MAX_SIDE = 15
export const COLORS = 5
export const LIMITS = { title: 40, to: 30, from: 30, note: 300 }

export const emptyTape: Tape = { title: '', to: '', from: '', note: '', color: 0, sides: [[], []] }

/** Añade las canciones que falten y reparte para que las dos caras queden parecidas. */
export function record(tape: Tape, tracks: Track[]): Tape {
  const [a, b] = tape.sides
  const known = new Set([...a, ...b].map((track) => track.id))
  const fresh = [...new Map(tracks.map((track) => [track.id, track])).values()].filter((track) => !known.has(track.id))
  const half = Math.ceil((a.length + b.length + fresh.length) / 2)
  const forA = Math.min(fresh.length, Math.max(0, Math.min(half, MAX_SIDE) - a.length))
  return { ...tape, sides: [[...a, ...fresh.slice(0, forA)], [...b, ...fresh.slice(forA)].slice(0, MAX_SIDE)] }
}

export function moveTrack(tape: Tape, side: Side, index: number, delta: -1 | 1): Tape {
  const list = [...tape.sides[side]]
  const to = index + delta
  if (!list[index] || !list[to]) return tape
  ;[list[index], list[to]] = [list[to], list[index]]
  return withSide(tape, side, list)
}

export const removeTrack = (tape: Tape, side: Side, index: number) => withSide(tape, side, tape.sides[side].toSpliced(index, 1))

export function switchSide(tape: Tape, side: Side, index: number): Tape {
  const other: Side = side ? 0 : 1
  const track = tape.sides[side][index]
  if (!track || tape.sides[other].length >= MAX_SIDE) return tape
  return withSide(removeTrack(tape, side, index), other, [...tape.sides[other], track])
}

const withSide = (tape: Tape, side: Side, list: Track[]): Tape => ({ ...tape, sides: side ? [tape.sides[0], list] : [list, tape.sides[1]] })

/** Textos y color de fuera: se recortan a lo que admite el editor. */
function cover(get: (key: keyof Cover) => unknown): Cover {
  const text = (key: keyof typeof LIMITS) => String(get(key) ?? '').slice(0, LIMITS[key])
  const color = Number(get('color'))
  return { title: text('title'), to: text('to'), from: text('from'), note: text('note'), color: Number.isInteger(color) && color >= 0 && color < COLORS ? color : 0 }
}

/** El borrador guardado; si no se entiende, una cinta virgen. */
export function parseTape(raw: string | null): Tape {
  try {
    const data = JSON.parse(raw ?? '') as Tape
    const [a = [], b = []] = data.sides.map((side) => side.filter(isTrack).slice(0, MAX_SIDE))
    return { ...cover((key) => data[key]), sides: [a, b] }
  } catch {
    return emptyTape
  }
}

// Todo va detrás de la almohadilla: el navegador no manda esa parte al servidor,
// así que la dedicatoria solo la ve quien tiene el enlace.
export function giftHash(tape: Tape) {
  const [a, b] = tape.sides
  const country = storeOf(a[0] ?? b[0])
  const params = new URLSearchParams({ c: country, a: formatSongs(a, country), b: formatSongs(b, country) })
  for (const key of ['title', 'to', 'from', 'note', 'color'] as const) {
    const value = String(tape[key]).trim()
    if (value) params.set(key, value)
  }
  return `#${params}`
}

export function parseGift(hash: string): Gift | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const side = (key: string) => {
    const text = params.get(key)
    return text ? parseSongs(text, params.get('c') ?? '') : []
  }
  const [a, b] = [side('a'), side('b')]
  if (!a || !b || !(a.length + b.length) || a.length > MAX_SIDE || b.length > MAX_SIDE) return null
  return { ...cover((key) => params.get(key)), sides: [a, b] }
}
