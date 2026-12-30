import type { Track } from './itunes.ts'

export type Lyrics = { instrumental: true } | { instrumental: false; text: string }

/** Apple añade «(Remastered 2011)», «- Single Version»… que LRCLIB no suele llevar. */
export function simplify(title: string) {
  const short = title
    .replace(/\s*[([][^)\]]*[)\]]/g, '')
    .replace(/\s+-\s+[^-]*\b(remaster(ed)?|version|mix|edit|live)\b.*$/i, '')
    .trim()
  return short || title
}

export function pickLyrics(body: unknown): Lyrics | null {
  if (!Array.isArray(body)) throw new Error('Respuesta de LRCLIB no reconocida')
  const found = body.find((item) => typeof item?.plainLyrics === 'string' && item.plainLyrics.trim())
  if (found) return { instrumental: false, text: found.plainLyrics.trim() }
  return body.some((item) => item?.instrumental === true) ? { instrumental: true } : null
}

export async function findLyrics({ title, artist }: Track, signal: AbortSignal) {
  // Primero tal cual; si no hay nada, sin coletillas y solo con el primer artista.
  const tries = [
    [title, artist],
    [simplify(title), artist.split(/\s*[,&]\s*/)[0]],
  ]
  for (const [i, [track_name, artist_name]] of tries.entries()) {
    if (i > 0 && track_name === title && artist_name === artist) break
    const response = await fetch(`https://lrclib.net/api/search?${new URLSearchParams({ track_name, artist_name })}`, { signal })
    if (!response.ok) throw new Error(`LRCLIB respondió ${response.status}`)
    const lyrics = pickLyrics(await response.json())
    if (lyrics) return lyrics
  }
  return null
}
