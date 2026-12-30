import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { useI18n } from './i18n.tsx'
import { lookupTracks, type Track } from './itunes.ts'
import { findLyrics, type Lyrics } from './lrclib.ts'
import { useTitle } from './pages.tsx'
import { SaveButton } from './SaveButton.tsx'
import { TrackRow } from './TrackRow.tsx'

type State<T> = { key: string; value?: T; error?: boolean }

/** Pide algo cada vez que cambia `key`; `null` como `load` es no pedir nada. */
function useRequest<T>(key: string, load: ((signal: AbortSignal) => Promise<T>) | null) {
  const [state, setState] = useState<State<T>>()
  useEffect(() => {
    if (!load) return
    const abort = new AbortController()
    load(AbortSignal.any([abort.signal, AbortSignal.timeout(20_000)])).then(
      (value) => setState({ key, value }),
      () => abort.signal.aborted || setState({ key, error: true }),
    )
    return () => abort.abort()
  }, [key])
  return state?.key === key ? state : undefined
}

export function TrackPage() {
  const { t, lang } = useI18n()
  const { id = '' } = useParams()
  const valid = /^\d{1,15}$/.test(id)
  const country = lang === 'en' ? 'US' : 'ES'

  const song = useRequest<Track[]>(`${country}|${id}`, valid ? (signal) => lookupTracks([Number(id)], country, signal) : null)
  const track = song?.value?.[0]
  const lyrics = useRequest<Lyrics | null>(String(track?.id), track ? (signal) => findLyrics(track, signal) : null)
  useTitle(track?.title ?? t('track'))

  if (!valid || (song && !track))
    return (
      <p className="status" role="alert">
        {song?.error ? t('searchError') : t('noTrack')}
      </p>
    )
  if (!track) return <p className="status" role="status">{t('loading')}</p>

  return (
    <>
      <h1>{track.title}</h1>
      <ul className="results toolbar">
        <TrackRow tracks={[track]} index={0}>
          <SaveButton track={track} />
        </TrackRow>
      </ul>
      <section className="panel lyrics">
        <h2>{t('lyrics')}</h2>
        {!lyrics && <p role="status">{t('loading')}</p>}
        {lyrics?.error && <p role="alert">{t('lyricsError')}</p>}
        {lyrics?.value === null && <p>{t('noLyrics')}</p>}
        {lyrics?.value?.instrumental && <p>{t('instrumental')}</p>}
        {lyrics?.value && !lyrics.value.instrumental && (
          <>
            <p className="words">{lyrics.value.text}</p>
            <p className="credit">
              {t('lyricsBy')}{' '}
              <a href="https://lrclib.net" target="_blank" rel="noreferrer">
                LRCLIB
              </a>
            </p>
          </>
        )}
      </section>
      <p className="credit">{t('courtesy')}</p>
    </>
  )
}
