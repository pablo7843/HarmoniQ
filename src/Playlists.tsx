import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { useI18n } from './i18n.tsx'
import { lookupTracks, type Track } from './itunes.ts'
import { useTitle } from './pages.tsx'
import { Icon } from './PixelArt.tsx'
import { usePlayer } from './player.tsx'
import { MAX_NAME, parseShare, shareQuery } from './playlists.ts'
import { usePlaylists } from './store.tsx'
import { TrackRow } from './TrackRow.tsx'

function StorageWarning() {
  const { t } = useI18n()
  return usePlaylists().failed && <p role="alert">{t('storageError')}</p>
}

export function Playlists() {
  const { t } = useI18n()
  const { lists, dispatch } = usePlaylists()
  useTitle(t('playlists'))

  const create = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    dispatch({ type: 'create', id: crypto.randomUUID(), name: String(new FormData(form).get('name')) })
    form.reset()
  }

  return (
    <>
      <h1>{t('playlists')}</h1>
      <form className="row" onSubmit={create}>
        <input name="name" placeholder={t('newPlaylist')} aria-label={t('newPlaylist')} maxLength={MAX_NAME} required />
        <button type="submit" className="button">
          {t('create')}
        </button>
      </form>
      <StorageWarning />
      {lists.length === 0 && <p className="status">{t('noPlaylists')}</p>}
      <ul className="results">
        {lists.map((list) => (
          <li className="panel" key={list.id}>
            <Link className="song" to={`/playlists/${list.id}`}>
              <strong>{list.name}</strong>
              <span>
                {t('songs')}: {list.tracks.length}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

export function PlaylistPage() {
  const { t, lang } = useI18n()
  const { id } = useParams()
  const { lists, dispatch } = usePlaylists()
  const player = usePlayer()
  const navigate = useNavigate()
  const [renaming, setRenaming] = useState(false)
  const [link, setLink] = useState<{ url: string; copied: boolean }>()
  const list = lists.find((item) => item.id === id)
  useTitle(list?.name ?? t('playlist'))

  if (!list)
    return (
      <section className="hero">
        <h1 className="notice">{t('noPlaylist')}</h1>
        <Link className="button" to="/playlists">
          {t('playlists')}
        </Link>
      </section>
    )

  const rename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    dispatch({ type: 'rename', id: list.id, name: String(new FormData(event.currentTarget).get('name')) })
    setRenaming(false)
    setLink(undefined)
  }

  const share = async () => {
    const url = `${location.origin}/share?${shareQuery(list, lang === 'en' ? 'US' : 'ES')}`
    const copied = await navigator.clipboard.writeText(url).then(
      () => true,
      () => false,
    )
    setLink({ url, copied })
  }

  const remove = () => {
    if (!confirm(t('confirmDelete'))) return
    dispatch({ type: 'delete', id: list.id })
    navigate('/playlists')
  }

  return (
    <>
      {renaming ? (
        <form className="row" onSubmit={rename}>
          <input name="name" defaultValue={list.name} aria-label={t('name')} maxLength={MAX_NAME} required autoFocus />
          <button type="submit" className="button">
            {t('keep')}
          </button>
          <button type="button" className="chip" onClick={() => setRenaming(false)}>
            {t('cancel')}
          </button>
        </form>
      ) : (
        <h1>{list.name}</h1>
      )}
      <div className="row toolbar">
        <button type="button" className="button" disabled={!list.tracks.length} onClick={() => player.playAll(list.tracks)}>
          {t('playAll')}
        </button>
        <button type="button" className="chip" disabled={!list.tracks.length} onClick={share}>
          {t('share')}
        </button>
        <button type="button" className="chip" onClick={() => setRenaming(true)}>
          {t('rename')}
        </button>
        <button type="button" className="chip" onClick={remove}>
          {t('delete')}
        </button>
      </div>
      {link && (
        <div className="share">
          <p role="status">{link.copied ? t('copied') : t('copyManual')}</p>
          <input readOnly value={link.url} aria-label={t('share')} onFocus={(e) => e.target.select()} />
        </div>
      )}
      <StorageWarning />
      {list.tracks.length === 0 ? (
        <p className="status">
          {t('emptyPlaylist')} <Link to="/search">{t('cta')}</Link>
        </p>
      ) : (
        <ol className="results">
          {list.tracks.map((track, i) => (
            <TrackRow key={track.id} tracks={list.tracks} index={i}>
              <button type="button" className="icon" disabled={i === 0} aria-label={`${t('up')}: ${track.title}`} onClick={() => (dispatch({ type: 'move', id: list.id, trackId: track.id, delta: -1 }), setLink(undefined))}>
                <Icon name="up" />
              </button>
              <button type="button" className="icon" disabled={i === list.tracks.length - 1} aria-label={`${t('down')}: ${track.title}`} onClick={() => (dispatch({ type: 'move', id: list.id, trackId: track.id, delta: 1 }), setLink(undefined))}>
                <Icon name="down" />
              </button>
              <button type="button" className="icon" aria-label={`${t('removeSong')}: ${track.title}`} onClick={() => (dispatch({ type: 'remove', id: list.id, trackId: track.id }), setLink(undefined))}>
                <Icon name="close" />
              </button>
            </TrackRow>
          ))}
        </ol>
      )}
    </>
  )
}

export function Shared() {
  const { t } = useI18n()
  const [params] = useSearchParams()
  const share = parseShare(params)
  const query = params.toString()
  const { dispatch } = usePlaylists()
  const player = usePlayer()
  const navigate = useNavigate()
  const [result, setResult] = useState<{ query: string; tracks: Track[] | null }>()
  useTitle(share?.name ?? t('playlist'))

  useEffect(() => {
    if (!share) return
    const abort = new AbortController()
    lookupTracks(share.ids, share.country, abort.signal).then(
      (tracks) => setResult({ query, tracks }),
      () => abort.signal.aborted || setResult({ query, tracks: null }),
    )
    return () => abort.abort()
  }, [query])

  if (!share) return <h1 className="notice">{t('badLink')}</h1>
  const tracks = result?.query === query ? result.tracks : undefined

  const save = () => {
    const id = crypto.randomUUID()
    dispatch({ type: 'create', id, name: share.name, tracks: tracks! })
    navigate(`/playlists/${id}`)
  }

  return (
    <>
      <p>{t('shared')}</p>
      <h1>{share.name}</h1>
      <p className="status" role="status">
        {tracks === undefined && t('loading')}
        {tracks === null && t('searchError')}
        {tracks && tracks.length < share.ids.length && t('missing')}
      </p>
      {tracks && tracks.length > 0 && (
        <>
          <div className="row toolbar">
            <button type="button" className="button" onClick={() => player.playAll(tracks)}>
              {t('playAll')}
            </button>
            <button type="button" className="chip" onClick={save}>
              {t('saveShared')}
            </button>
          </div>
          <ol className="results">
            {tracks.map((track, i) => (
              <TrackRow key={track.id} tracks={tracks} index={i} />
            ))}
          </ol>
          <p className="credit">{t('courtesy')}</p>
        </>
      )}
    </>
  )
}
