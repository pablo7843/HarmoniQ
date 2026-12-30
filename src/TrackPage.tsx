import { useParams, useSearchParams } from 'react-router'
import { storeFor } from './countries.ts'
import { useI18n } from './i18n.tsx'
import { lookupTracks, type Track } from './itunes.ts'
import { findLyrics, type Lyrics } from './lrclib.ts'
import { useTitle } from './pages.tsx'
import { SaveButton } from './SaveButton.tsx'
import { TrackRow } from './TrackRow.tsx'
import { useRequest } from './useRequest.ts'

export function TrackPage() {
  const { t, lang } = useI18n()
  const { id = '' } = useParams()
  const valid = /^\d{1,15}$/.test(id)
  const [params] = useSearchParams()
  const asked = params.get('c')
  const country = asked && /^[A-Z]{2}$/.test(asked) ? asked : storeFor(lang)

  const song = useRequest<Track[]>(`${country}|${id}`, valid ? (signal) => lookupTracks([{ id: Number(id), country }], signal) : null)
  const track = song?.value?.[0]
  const lyrics = useRequest<Lyrics | null>(String(track?.id), track ? (signal) => findLyrics(track, signal) : null)
  useTitle(track?.title ?? t('track'))

  if (!valid || (song && !track))
    return (
      <h1 className="notice">
        {song?.error ? t('searchError') : t('noTrack')}
      </h1>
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
