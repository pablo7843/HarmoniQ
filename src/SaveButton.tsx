import { useRef, useState, type FormEvent } from 'react'
import { useI18n } from './i18n.tsx'
import type { Track } from './itunes.ts'
import { Icon } from './PixelArt.tsx'
import { MAX_NAME, MAX_TRACKS } from './playlists.ts'
import { usePlaylists } from './store.tsx'

export function SaveButton({ track }: { track: Track }) {
  const { t } = useI18n()
  const { lists, dispatch, failed } = usePlaylists()
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  const show = () => {
    setOpen(true)
    dialog.current!.showModal()
  }

  const create = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    dispatch({ type: 'create', id: crypto.randomUUID(), name: String(new FormData(form).get('name')), tracks: [track] })
    form.reset()
  }

  return (
    <>
      <button type="button" className="icon" title={t('save')} aria-label={`${t('save')}: ${track.title}`} onClick={show}>
        <Icon name="heart" />
      </button>
      <dialog ref={dialog} className="panel" aria-label={t('save')} onClose={() => setOpen(false)}>
        {/* Cerrado no pinta nada: hay un botón de estos por canción. */}
        {open && (
          <>
            <h2>{t('save')}</h2>
            <p>{track.title}</p>
            <ul>
              {lists.map((list) => {
                const saved = list.tracks.some((item) => item.id === track.id)
                const full = !saved && list.tracks.length >= MAX_TRACKS
                return (
                  <li key={list.id}>
                    <button
                      type="button"
                      className="chip"
                      aria-pressed={saved}
                      disabled={full}
                      title={full ? t('full') : undefined}
                      onClick={() => dispatch(saved ? { type: 'remove', id: list.id, trackId: track.id } : { type: 'add', id: list.id, track })}
                    >
                      {saved ? '✓ ' : ''}
                      {list.name}
                    </button>
                  </li>
                )
              })}
            </ul>
            <form className="row" onSubmit={create}>
              <input name="name" placeholder={t('newPlaylist')} aria-label={t('newPlaylist')} maxLength={MAX_NAME} required />
              <button type="submit" className="button">
                {t('create')}
              </button>
            </form>
            {failed && <p role="alert">{t('storageError')}</p>}
            <button type="button" className="chip" onClick={() => dialog.current!.close()}>
              {t('done')}
            </button>
          </>
        )}
      </dialog>
    </>
  )
}
