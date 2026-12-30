export const LANGS = ['es', 'en', 'val'] as const
export type Lang = (typeof LANGS)[number]

const es = {
  home: 'Inicio',
  search: 'Buscar',
  playlists: 'Playlists',
  language: 'Idioma',
  skip: 'Saltar al contenido',
  tagline: 'Busca una canción, escucha un fragmento, guárdala y lee su letra. Sin cuentas.',
  cta: 'Buscar canciones',
  listenTitle: 'Escucha',
  listenText: 'Fragmentos de 30 segundos de casi cualquier canción.',
  saveTitle: 'Guarda',
  saveText: 'Listas en tu navegador, que puedes compartir con un enlace.',
  lyricsTitle: 'Lee',
  lyricsText: 'La letra junto a la canción.',
  soon: 'En construcción. Vuelve pronto.',
  playlist: 'Playlist',
  track: 'Canción',
  notFound: 'Aquí no suena nada.',
  back: 'Volver al inicio',
}

export type Key = keyof typeof es

const en: Record<Key, string> = {
  home: 'Home',
  search: 'Search',
  playlists: 'Playlists',
  language: 'Language',
  skip: 'Skip to content',
  tagline: 'Search a song, hear a preview, save it and read the lyrics. No accounts.',
  cta: 'Search songs',
  listenTitle: 'Listen',
  listenText: '30-second previews of almost any song.',
  saveTitle: 'Save',
  saveText: 'Playlists in your browser that you can share with a link.',
  lyricsTitle: 'Read',
  lyricsText: 'The lyrics next to the song.',
  soon: 'Under construction. Come back soon.',
  playlist: 'Playlist',
  track: 'Song',
  notFound: 'Nothing is playing here.',
  back: 'Back to home',
}

const val: Record<Key, string> = {
  home: 'Inici',
  search: 'Buscar',
  playlists: 'Playlists',
  language: 'Idioma',
  skip: 'Saltar al contingut',
  tagline: 'Busca una cançó, escolta un fragment, guarda-la i llig la lletra. Sense comptes.',
  cta: 'Buscar cançons',
  listenTitle: 'Escolta',
  listenText: 'Fragments de 30 segons de quasi qualsevol cançó.',
  saveTitle: 'Guarda',
  saveText: 'Llistes en el teu navegador, que pots compartir amb un enllaç.',
  lyricsTitle: 'Llig',
  lyricsText: 'La lletra al costat de la cançó.',
  soon: 'En construcció. Torna prompte.',
  playlist: 'Playlist',
  track: 'Cançó',
  notFound: 'Ací no sona res.',
  back: "Tornar a l'inici",
}

export const messages: Record<Lang, Record<Key, string>> = { es, en, val }

/** La elección guardada manda; si no, el primer idioma del navegador que reconozcamos; si no, inglés. */
export function pickLang(saved: string | null, preferred: readonly string[]): Lang {
  if (LANGS.includes(saved as Lang)) return saved as Lang
  for (const tag of preferred) {
    const base = tag.toLowerCase().split('-')[0]
    if (base === 'ca') return 'val'
    if (base === 'es' || base === 'en') return base
  }
  return 'en'
}
