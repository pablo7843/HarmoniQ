import { createContext, useContext, useEffect, useReducer, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useI18n } from './i18n.tsx'
import { trackPath, type Track } from './itunes.ts'
import { Icon } from './PixelArt.tsx'
import { emptyQueue, queueReducer } from './queue.ts'
import { SaveButton } from './SaveButton.tsx'
import { AlbumLink, ArtistLink } from './TrackLinks.tsx'

type PlayerApi = {
  current: Track | undefined
  playing: boolean
  /** Reproduce `tracks[index]` con la lista como cola; si ya es la actual, pausa o sigue. */
  play: (tracks: Track[], index: number) => void
  add: (track: Track) => void
  /** Empieza la lista desde el principio. */
  playAll: (tracks: Track[]) => void
  /** Segundo por el que va; es una función para no repintar todo con cada avance. */
  time: () => number
}

const Player = createContext<PlayerApi | null>(null)

export function usePlayer() {
  const value = useContext(Player)
  if (!value) throw new Error('usePlayer fuera de PlayerProvider')
  return value
}

const clock = (seconds: number) => `0:${String(Math.floor(seconds)).padStart(2, '0')}`

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [queue, dispatch] = useReducer(queueReducer, emptyQueue)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(30)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)

  const entry = queue.entries[queue.index]
  const current = entry?.track

  // Cambia con la entrada de la cola, no con la canción: la misma dos veces seguidas vuelve a empezar.
  useEffect(() => {
    const element = audio.current!
    setTime(0)
    setFailed(false)
    if (!entry) {
      element.removeAttribute('src')
      element.load()
      return
    }
    element.src = entry.track.preview
    // Si el navegador no deja sonar solo, queda en pausa con el botón de reproducir.
    element.play().catch(() => {})
  }, [entry?.key])

  const toggle = () => {
    const element = audio.current!
    if (element.paused) element.play().catch(() => {})
    else element.pause()
  }

  const previous = () => {
    if (audio.current!.currentTime > 3 || queue.index === 0) audio.current!.currentTime = 0
    else dispatch({ type: 'jump', index: queue.index - 1 })
  }

  const api: PlayerApi = {
    current,
    playing,
    play: (tracks, index) => (tracks[index].id === current?.id ? toggle() : dispatch({ type: 'play', tracks, index })),
    add: (track) => dispatch({ type: 'add', track }),
    playAll: (tracks) => dispatch({ type: 'play', tracks, index: 0 }),
    time: () => audio.current?.currentTime ?? 0,
  }

  return (
    <Player value={api}>
      {children}
      <audio
        ref={audio}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 30)}
        onEnded={() => dispatch({ type: 'jump', index: queue.index + 1 })}
        onError={() => setFailed(true)}
      />
      {current && (
        <aside className="player" aria-label={t('player')}>
          {open && (
            <ol className="queue" aria-label={t('queue')}>
              {queue.entries.map((item, i) => (
                <li key={item.key} aria-current={i === queue.index}>
                  <button type="button" className="queue-song" onClick={() => dispatch({ type: 'jump', index: i })}>
                    {item.track.title} <small>{item.track.artist}</small>
                  </button>
                  {i !== queue.index && (
                    <button type="button" className="icon" aria-label={`${t('remove')}: ${item.track.title}`} onClick={() => dispatch({ type: 'remove', index: i })}>
                      <Icon name="close" />
                    </button>
                  )}
                </li>
              ))}
            </ol>
          )}
          <div className="player-bar">
            <img src={current.art || undefined} alt="" width="56" height="56" />
            <div className="player-song">
              <strong>{current.title}</strong>
              <span>
                <ArtistLink track={current} />
              </span>
              <div className="links">
                <Link to={trackPath(current)}>{t('lyrics')}</Link>
                <AlbumLink track={current}>{t('album')}</AlbumLink>
                <a href={current.url} target="_blank" rel="noreferrer">
                  {t('listenApple')}
                </a>
              </div>
            </div>
            <div className="controls">
              <button type="button" className="icon" aria-label={t('previous')} onClick={previous}>
                <Icon name="previous" />
              </button>
              <button type="button" className="icon main" aria-label={playing ? t('pause') : t('play')} onClick={toggle}>
                <Icon name={playing ? 'pause' : 'play'} />
              </button>
              <button type="button" className="icon" aria-label={t('next')} disabled={queue.index >= queue.entries.length - 1} onClick={() => dispatch({ type: 'jump', index: queue.index + 1 })}>
                <Icon name="next" />
              </button>
            </div>
            <SaveButton track={current} />
            <div className="seek">
              <span>{clock(time)}</span>
              <input type="range" min="0" max={duration} step="0.1" value={time} aria-label={t('position')} aria-valuetext={clock(time)} onChange={(e) => (audio.current!.currentTime = Number(e.target.value))} />
              <span>{clock(duration)}</span>
            </div>
            <button type="button" className="chip" aria-expanded={open} onClick={() => setOpen(!open)}>
              {t('queue')} ({queue.entries.length})
            </button>
            <button type="button" className="icon" aria-label={t('close')} onClick={() => (setOpen(false), dispatch({ type: 'clear' }))}>
              <Icon name="close" />
            </button>
          </div>
          {failed && <p role="alert">{t('playError')}</p>}
        </aside>
      )}
    </Player>
  )
}
