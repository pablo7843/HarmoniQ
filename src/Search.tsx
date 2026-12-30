import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { useI18n } from './i18n.tsx'
import { searchTracks, type Track } from './itunes.ts'
import { useTitle } from './pages.tsx'
import { Equalizer, Icon } from './PixelArt.tsx'
import { usePlayer } from './player.tsx'

export function Search() {
  const { t, lang } = useI18n()
  const [params, setParams] = useSearchParams()
  const term = params.get('q')?.trim() ?? ''
  const country = lang === 'en' ? 'US' : 'ES'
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
            {tracks.map((track, i) => {
              const isCurrent = player.current?.id === track.id
              const isPlaying = isCurrent && player.playing
              return (
                <li className="panel" key={track.id} aria-current={isCurrent}>
                  <img src={track.art} alt="" width="64" height="64" loading="lazy" />
                  <div className="song">
                    <strong>
                      {track.title} {isPlaying && <Equalizer />}
                    </strong>
                    <span>
                      {track.artist} · {track.album}
                    </span>
                    <a href={track.url} target="_blank" rel="noreferrer">
                      {t('listenApple')}
                    </a>
                  </div>
                  <button type="button" className="icon main" aria-label={`${isPlaying ? t('pause') : t('play')}: ${track.title}`} onClick={() => player.play(tracks, i)}>
                    <Icon name={isPlaying ? 'pause' : 'play'} />
                  </button>
                  <button type="button" className="icon" title={t('addQueue')} aria-label={`${t('addQueue')}: ${track.title}`} onClick={() => player.add(track)}>
                    <Icon name="add" />
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="credit">{t('courtesy')}</p>
        </>
      )}
    </>
  )
}
