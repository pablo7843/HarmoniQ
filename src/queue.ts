import type { Track } from './itunes.ts'

/** `key` distingue dos apariciones de la misma canción en la cola. */
export type Entry = { key: number; track: Track }
export type Queue = { entries: Entry[]; index: number; nextKey: number }

export type Action =
  | { type: 'play'; tracks: Track[]; index: number }
  | { type: 'add'; track: Track }
  | { type: 'jump'; index: number }
  | { type: 'remove'; index: number }
  | { type: 'clear' }

export const emptyQueue: Queue = { entries: [], index: 0, nextKey: 0 }

export function queueReducer(queue: Queue, action: Action): Queue {
  const { entries, index, nextKey } = queue
  switch (action.type) {
    case 'play':
      return {
        entries: action.tracks.map((track, i) => ({ key: nextKey + i, track })),
        index: action.index,
        nextKey: nextKey + action.tracks.length,
      }
    case 'add':
      return { entries: [...entries, { key: nextKey, track: action.track }], index, nextKey: nextKey + 1 }
    case 'jump':
      return action.index >= 0 && action.index < entries.length ? { ...queue, index: action.index } : queue
    case 'remove':
      // La que suena no se quita: para eso está cerrar el reproductor.
      if (action.index === index) return queue
      return { entries: entries.filter((_, i) => i !== action.index), index: action.index < index ? index - 1 : index, nextKey }
    case 'clear':
      return { ...emptyQueue, nextKey }
  }
}
