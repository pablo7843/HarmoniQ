import { Link, useParams } from 'react-router'
import { loadAlbum, loadArtist, type Album } from './discography.ts'
import { useI18n } from './i18n.tsx'
import { albumOf, storeOf } from './itunes.ts'
import { useTitle } from './pages.tsx'
import { Icon } from './PixelArt.tsx'
import { usePlayer } from './player.tsx'
import { SaveButton } from './SaveButton.tsx'
import { TrackRow } from './TrackRow.tsx'
import { useRequest, useStore } from './useRequest.ts'

const valid = (id: string) => /^\d{1,15}$/.test(id)

function Shelf({ title, albums, country }: { title: string; albums: Album[]; country: string }) {
  if (!albums.length) return null
  return (
    <section>
      <h2>
        {title} ({albums.length})
      </h2>
      <ul className="shelf">
        {albums.map((album) => (
          <li key={album.id}>
            <Link to={`/album/${album.id}?c=${country}`}>
              <span className="sleeve">
                {/* La carátula se pide diminuta y se amplía: sale ya en píxeles. */}
                <img src={album.art.replace('100x100bb', '50x50bb')} alt="" loading="lazy" />
              </span>
              <span className="label">
                <span>{album.title}</span> <small>{album.year}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ArtistPage() {
  const { t } = useI18n()
  const { id = '' } = useParams()
  const country = useStore()
  const request = useRequest(`${country}|${id}`, valid(id) ? (signal) => loadArtist(id, country, signal) : null)
  const artist = request?.value
  useTitle(artist?.name ?? t('artist'))

  if (!valid(id) || (request && !artist)) return <h1 className="notice">{request?.error ? t('searchError') : t('noArtist')}</h1>
  if (!artist) return <p className="status" role="status">{t('loading')}</p>

  return (
    <>
      <h1>{artist.name}</h1>
      <p>
        {artist.genre} ·{' '}
        <a href={artist.url} target="_blank" rel="noreferrer">
          {t('seeApple')}
        </a>
      </p>
      {artist.albums.length === 0 && <p className="status">{t('noAlbums')}</p>}
      <Shelf title={t('albums')} albums={artist.albums.filter((album) => !album.single)} country={country} />
      <Shelf title={t('singles')} albums={artist.albums.filter((album) => album.single)} country={country} />
    </>
  )
}

export function AlbumPage() {
  const { t } = useI18n()
  const player = usePlayer()
  const { id = '' } = useParams()
  const country = useStore()
  const request = useRequest(`${country}|${id}`, valid(id) ? (signal) => loadAlbum(id, country, signal) : null)
  useTitle(request?.value?.album.title ?? t('album'))

  if (!valid(id) || (request && !request.value)) return <h1 className="notice">{request?.error ? t('searchError') : t('noAlbum')}</h1>
  if (!request?.value) return <p className="status" role="status">{t('loading')}</p>

  const { album, tracks } = request.value
  const spinning = player.playing && player.current !== undefined && albumOf(player.current) === id && storeOf(player.current) === country

  return (
    <>
      <section className="album">
        <span className={spinning ? 'sleeve open spinning' : 'sleeve open'}>
          <img src={album.art.replace('100x100bb', '600x600bb')} alt="" />
        </span>
        <div>
          <h1>{album.title}</h1>
          <p className="by">{album.artistId ? <Link to={`/artist/${album.artistId}?c=${country}`}>{album.artist}</Link> : album.artist}</p>
          <p>
            {[album.year, album.genre, `${t('songs')}: ${album.songs}`].filter(Boolean).join(' · ')}
          </p>
          <div className="row">
            <button type="button" className="button" disabled={!tracks.length} onClick={() => player.playAll(tracks)}>
              {t('playAll')}
            </button>
            <a href={album.url} target="_blank" rel="noreferrer">
              {t('listenApple')}
            </a>
          </div>
        </div>
      </section>
      {tracks.length < album.songs && <p className="status">{t('noPreviews')}</p>}
      <ol className="results">
        {tracks.map((track, i) => (
          <TrackRow key={track.id} tracks={tracks} index={i}>
            <SaveButton track={track} />
            <button type="button" className="icon" title={t('addQueue')} aria-label={`${t('addQueue')}: ${track.title}`} onClick={() => player.add(track)}>
              <Icon name="add" />
            </button>
          </TrackRow>
        ))}
      </ol>
      <p className="credit">{t('courtesy')}</p>
    </>
  )
}
