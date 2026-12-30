import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useI18n } from './i18n.tsx'
import { lookupTracks } from './itunes.ts'
import { readLocal, writeLocal } from './local.ts'
import { COLORS, emptyTape, giftHash, LIMITS, MAX_SIDE, moveTrack, parseGift, parseTape, record, removeTrack, switchSide, type Side } from './mixtape.ts'
import { useTitle } from './pages.tsx'
import { Icon } from './PixelArt.tsx'
import { usePlayer } from './player.tsx'
import { SaveButton } from './SaveButton.tsx'
import { ShareLink } from './ShareLink.tsx'
import { usePlaylists } from './store.tsx'
import { TapeArt } from './TapeArt.tsx'
import { TrackRow } from './TrackRow.tsx'
import { useRequest } from './useRequest.ts'

const SIDES = [0, 1] as const
const letter = (side: Side) => (side ? 'B' : 'A')

export function MixtapeEditor() {
  const { t } = useI18n()
  const { lists } = usePlaylists()
  const [params] = useSearchParams()
  const full = lists.filter((list) => list.tracks.length > 0)
  const asked = full.find((list) => list.id === params.get('from'))
  const [tape, setTape] = useState(() => {
    const draft = parseTape(readLocal('mixtape'))
    // Desde una playlist se graba sola, salvo que haya otra cinta a medias.
    return asked && !draft.sides.flat().length ? { ...record(draft, asked.tracks), title: draft.title || asked.name.slice(0, LIMITS.title) } : draft
  })
  const [side, setSide] = useState<Side>(0)
  useTitle(t('mixtape'))

  useEffect(() => writeLocal('mixtape', JSON.stringify(tape)), [tape])

  const empty = !tape.sides.flat().length
  const hash = empty ? '' : giftHash(tape)

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const list = full.find((item) => item.id === new FormData(event.currentTarget).get('list'))
    if (list) setTape({ ...record(tape, list.tracks), title: tape.title || list.name.slice(0, LIMITS.title) })
  }

  return (
    <>
      <h1>{t('mixtape')}</h1>
      <p>{t('mixtapeText')}</p>

      <div className="studio">
        <div>
          <TapeArt {...tape} side={side} playing={false} progress={0} />
          <div className="row">
            <button type="button" className="chip" onClick={() => setSide(side ? 0 : 1)}>
              {t('flip')}
            </button>
            {!empty && <Link to={`/tape${hash}`}>{t('seeGift')}</Link>}
          </div>
        </div>
        <div className="fields">
          {(['title', 'to', 'from'] as const).map((key) => (
            <label key={key}>
              {t(key === 'title' ? 'tapeTitle' : key)}
              <input value={tape[key]} maxLength={LIMITS[key]} onChange={(e) => setTape({ ...tape, [key]: e.target.value })} />
            </label>
          ))}
          <label>
            {t('note')}
            <textarea value={tape.note} maxLength={LIMITS.note} rows={3} onChange={(e) => setTape({ ...tape, note: e.target.value })} />
          </label>
          <fieldset>
            <legend>{t('color')}</legend>
            {Array.from({ length: COLORS }, (_, color) => (
              <input key={color} type="radio" name="color" className={`land${color}`} aria-label={`${t('color')} ${color + 1}`} checked={tape.color === color} onChange={() => setTape({ ...tape, color })} />
            ))}
          </fieldset>
        </div>
      </div>

      <h2>{t('tapeSongs')}</h2>
      {full.length > 0 ? (
        <form className="row" onSubmit={add}>
          <select name="list" defaultValue={asked?.id} aria-label={t('playlist')}>
            {full.map((list) => (
              <option key={list.id} value={list.id}>
                {list.name} ({list.tracks.length})
              </option>
            ))}
          </select>
          <button type="submit" className="chip">
            {t('recordList')}
          </button>
        </form>
      ) : (
        <p className="status">
          {t('needPlaylist')} <Link to="/">{t('goJukebox')}</Link>
        </p>
      )}

      <div className="sides">
        {SIDES.map((current) => (
          <section className="panel" key={current}>
            <h3>
              {t('side')} {letter(current)} ({tape.sides[current].length}/{MAX_SIDE})
            </h3>
            <ol>
              {tape.sides[current].map((track, i, list) => (
                <li key={track.id}>
                  <span className="song">
                    <strong>{track.title}</strong>
                    <span>{track.artist}</span>
                  </span>
                  <span className="actions">
                    <button type="button" className="icon" disabled={i === 0} aria-label={`${t('up')}: ${track.title}`} onClick={() => setTape(moveTrack(tape, current, i, -1))}>
                      <Icon name="up" />
                    </button>
                    <button type="button" className="icon" disabled={i === list.length - 1} aria-label={`${t('down')}: ${track.title}`} onClick={() => setTape(moveTrack(tape, current, i, 1))}>
                      <Icon name="down" />
                    </button>
                    <button type="button" className="icon" title={t('switchSide')} disabled={tape.sides[current ? 0 : 1].length >= MAX_SIDE} aria-label={`${t('switchSide')}: ${track.title}`} onClick={() => setTape(switchSide(tape, current, i))}>
                      <Icon name="swap" />
                    </button>
                    <button type="button" className="icon" aria-label={`${t('removeTape')}: ${track.title}`} onClick={() => setTape(removeTrack(tape, current, i))}>
                      <Icon name="close" />
                    </button>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <div className="row">
        <ShareLink className="button" url={empty ? null : `${location.origin}/tape${hash}`} label={t('giftLink')} />
        <button type="button" className="chip" onClick={() => confirm(t('confirmErase')) && setTape(emptyTape)}>
          {t('eraseTape')}
        </button>
      </div>
      <p className="credit">{t('tapePrivacy')}</p>
    </>
  )
}

/** Cada enlace empieza de cero: sin la `key`, un segundo regalo heredaría la cara del primero. */
export function GiftPage() {
  const { hash } = useLocation()
  return <Gift key={hash} hash={hash} />
}

function Gift({ hash }: { hash: string }) {
  const { t } = useI18n()
  const { dispatch } = usePlaylists()
  const navigate = useNavigate()
  const player = usePlayer()
  const gift = parseGift(hash)
  const [side, setSide] = useState<Side>(gift?.sides[0].length ? 0 : 1)
  const request = useRequest(hash, gift ? (signal) => lookupTracks(gift.sides.flat(), signal) : null)
  useTitle(gift?.title || t('mixtape'))

  if (!gift) return <h1 className="notice">{t('badLink')}</h1>

  const found = new Map(request?.value?.map((track) => [track.id, track]))
  const songs = (of: Side) => gift.sides[of].flatMap((song) => found.get(song.id) ?? [])
  const tracks = songs(side)
  const other: Side = side ? 0 : 1
  const index = tracks.findIndex((track) => track.id === player.current?.id)
  const playing = player.playing && index >= 0

  const flip = () => {
    setSide(other)
    // Como en un casete: si estaba sonando, sigue por la otra cara.
    if (playing) player.playAll(songs(other))
  }

  const save = () => {
    const id = crypto.randomUUID()
    dispatch({ type: 'create', id, name: gift.title.trim() || t('mixtape'), tracks: request!.value! })
    navigate(`/playlists/${id}`)
  }

  return (
    <section className="gift">
      <h1>{gift.to ? `${t('tapeFor')} ${gift.to}` : t('tapeForYou')}</h1>
      <TapeArt {...gift} side={side} playing={playing} progress={index < 0 ? 0 : (index + 1) / tracks.length} />
      <div className="row">
        <button type="button" className="button" disabled={!tracks.length} onClick={() => (index < 0 ? player.playAll(tracks) : player.play(tracks, index))}>
          {playing ? t('pause') : `${t('play')} · ${t('side')} ${letter(side)}`}
        </button>
        <button type="button" className="chip" disabled={!songs(other).length} onClick={flip}>
          {t('flip')}
        </button>
      </div>
      {gift.note && (
        <blockquote>
          {gift.note}
          {gift.from && <footer>{gift.from}</footer>}
        </blockquote>
      )}
      <p role="status">
        {!request && t('loading')}
        {request?.error && t('searchError')}
        {request?.value && request.value.length < gift.sides.flat().length && t('missing')}
      </p>
      {tracks.length > 0 && (
        <>
          <h2>
            {t('side')} {letter(side)}
          </h2>
          <ol className="results">
            {tracks.map((track, i) => (
              <TrackRow key={track.id} tracks={tracks} index={i}>
                <SaveButton track={track} />
              </TrackRow>
            ))}
          </ol>
          <div className="row">
            <button type="button" className="chip" onClick={save}>
              {t('saveShared')}
            </button>
            <Link to="/mixtape">{t('makeYours')}</Link>
          </div>
          <p className="credit">{t('courtesy')}</p>
        </>
      )}
    </section>
  )
}
