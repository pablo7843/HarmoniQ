import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { storeFor } from './countries.ts'
import { useI18n } from './i18n.tsx'
import { searchTracks, type Track } from './itunes.ts'
import { useTitle } from './pages.tsx'
import { Icon } from './PixelArt.tsx'
import { usePlayer } from './player.tsx'
import { SaveButton } from './SaveButton.tsx'
import { TrackRow } from './TrackRow.tsx'

export function Search() {
  const { t, lang } = useI18n()
  const [params, setParams] = useSearchParams()
  const term = params.get('q')?.trim() ?? ''
  const country = storeFor(lang)
  const [attempt, setAttempt] = useState(0)
  const request = `${country}|${attempt}|${term}`
  const [result, setResult] = useState<{ request: string; tracks: Track[] | null }>()
  const player = usePlayer()
  useTitle(t('search'))

  useEffect(() => {
    if (!term) return
    const abort = new AbortController()
    searchTracks(term, country, abort.signal).then(
      (tracks) => setResult({ request, tracks }),
      () => abort.signal.aborted || setResult({ request, tracks: null }),
    )
    return () => abort.abort()
  }, [request])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const q = String(new FormData(event.currentTarget).get('q')).trim()
    if (!q) return
    if (q === term) setAttempt(attempt + 1)
    else setParams({ q })
  }

  const loading = term !== '' && result?.request !== request
  const tracks = term && !loading ? result?.tracks : undefined

  return (
    <>
      <h1>{t('search')}</h1>
      <form className="search" role="search" onSubmit={submit}>
        <input key={term} type="search" name="q" defaultValue={term} placeholder={t('searchPlaceholder')} aria-label={t('searchPlaceholder')} maxLength={100} required />
        <button type="submit" className="button">
          {t('search')}
        </button>
      </form>

      <p className="status" role="status">
        {loading && t('loading')}
        {tracks === null && t('searchError')}
        {tracks?.length === 0 && t('noResults')}
      </p>

      {tracks && tracks.length > 0 && (
        <>
          <ul className="results">
            {tracks.map((track, i) => (
              <TrackRow key={track.id} tracks={tracks} index={i}>
                <SaveButton track={track} />
                <button type="button" className="icon" title={t('addQueue')} aria-label={`${t('addQueue')}: ${track.title}`} onClick={() => player.add(track)}>
                  <Icon name="add" />
                </button>
              </TrackRow>
            ))}
          </ul>
          <p className="credit">{t('courtesy')}</p>
        </>
      )}
    </>
  )
}
