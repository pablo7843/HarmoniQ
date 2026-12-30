import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useI18n } from './i18n.tsx'
import { trackPath, type Track } from './itunes.ts'
import { Equalizer, Icon } from './PixelArt.tsx'
import { usePlayer } from './player.tsx'
import { AlbumLink, ArtistLink } from './TrackLinks.tsx'

/** Fila de canción común a la búsqueda y a las playlists; `children` son sus botones propios. */
export function TrackRow({ tracks, index, children }: { tracks: Track[]; index: number; children?: ReactNode }) {
  const { t } = useI18n()
  const player = usePlayer()
  const track = tracks[index]
  const isCurrent = player.current?.id === track.id
  const isPlaying = isCurrent && player.playing

  return (
    <li className="panel" aria-current={isCurrent}>
      <img src={track.art || undefined} alt="" width="64" height="64" loading="lazy" />
      <div className="song">
        <strong>
          {track.title} {isPlaying && <Equalizer />}
        </strong>
        <span>
          <ArtistLink track={track} />
          {track.album && ' · '}
          <AlbumLink track={track} />
        </span>
        <div className="links">
          <Link to={trackPath(track)}>{t('lyrics')}</Link>
          <a href={track.url} target="_blank" rel="noreferrer">
            {t('listenApple')}
          </a>
        </div>
      </div>
      <div className="actions">
        <button type="button" className="icon main" aria-label={`${isPlaying ? t('pause') : t('play')}: ${track.title}`} onClick={() => player.play(tracks, index)}>
          <Icon name={isPlaying ? 'pause' : 'play'} />
        </button>
        {children}
      </div>
    </li>
  )
}
