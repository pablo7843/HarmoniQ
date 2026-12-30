import { useEffect, useRef, type ReactNode } from 'react'
import { useI18n } from './i18n.tsx'
import type { Track } from './itunes.ts'
import { draw, HEIGHT, SLOTS, WIDTH, type Scene } from './jukeboxArt.ts'
import { BANDS, FPS, loadLevels } from './levels.ts'
import { usePlayer } from './player.tsx'
import { useRequest } from './useRequest.ts'

const CHANGE = 1.8 // segundos que tarda el brazo
const COIN = 0.7

/** Como en las de verdad: A1, A2… B1… */
const code = (index: number) => 'ABCD'[Math.floor(index / 5)] + ((index % 5) + 1)

export function Jukebox({ tracks, children }: { tracks: Track[]; children: ReactNode }) {
  const { t } = useI18n()
  const player = usePlayer()
  const { current, playing } = player
  const canvas = useRef<HTMLCanvasElement>(null)

  // Sin espectro (falla la descarga o el navegador no lo decodifica) la máquina se mueve igual, con luces de reposo.
  const levels = useRequest(String(current?.id), current ? (signal) => loadLevels(current.preview, signal) : null)?.value

  // Lo que suena puede venir de la búsqueda: entonces ocupa un hueco cualquiera, siempre el mismo.
  const found = tracks.findIndex((track) => track.id === current?.id)
  const slot = !current ? null : found >= 0 ? found : current.id % SLOTS

  // El bucle de dibujo lee de aquí para no volver a arrancar con cada cambio.
  const live = useRef({ playing, levels, time: player.time })
  live.current = { playing, levels, time: player.time }
  const disc = useRef({ slot: null as number | null, before: null as number | null, cover: null as HTMLImageElement | null, coverBefore: null as HTMLImageElement | null, since: -CHANGE })
  const coin = useRef(-COIN)

  useEffect(() => {
    const cover = current?.art ? new Image() : null
    if (cover) cover.src = current!.art
    const { slot: before, cover: coverBefore } = disc.current
    // Sin disco que devolver se salta esa parte.
    const since = performance.now() / 1000 - (before === null ? CHANGE * 0.4 : 0)
    disc.current = { slot, before, cover, coverBefore, since }
  }, [current?.id])

  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const shown = Array<number>(BANDS).fill(0)
    let last = 0
    let frame = requestAnimationFrame(function loop(ms) {
      frame = requestAnimationFrame(loop)
      const now = ms / 1000
      const step = Math.min(0.1, now - last)
      last = now
      const { playing, levels, time } = live.current
      const real = playing && levels?.[Math.floor(time() * FPS)]
      for (let band = 0; band < BANDS; band++) {
        const idle = 0.18 + 0.12 * Math.sin(now * 1.5 + band * 0.6)
        const target = still.matches ? 0.3 : real ? real[band] : idle
        // Sube deprisa y baja despacio: sigue el ritmo sin destellos.
        shown[band] += (target - shown[band]) * Math.min(1, step * (target > shown[band] ? 25 : 6))
      }
      const { since, ...discs } = disc.current
      const scene: Scene = { t: now, playing, levels: shown, ...discs, change: Math.min(1, (now - since) / CHANGE), coin: Math.min(1, (now - coin.current) / COIN) }
      draw(ctx, still.matches ? { ...scene, t: 0, change: 1, coin: 1 } : scene)
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  const insertCoin = () => {
    if (!tracks.length) return
    coin.current = performance.now() / 1000
    const others = tracks.flatMap((track, i) => (track.id === current?.id ? [] : i))
    player.play(tracks, others[Math.floor(Math.random() * others.length)] ?? 0)
  }

  return (
    <div className="jukebox">
      <div className="machine">
        {/* El clic en la máquina es un atajo; el botón de debajo hace lo mismo con teclado. */}
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} onClick={insertCoin} aria-hidden="true" />
        <button type="button" className="button" disabled={!tracks.length} onClick={insertCoin}>
          {t('coin')}
        </button>
      </div>
      <div className="menu">
        {children}
        <ol className="strips">
          {tracks.map((track, i) => {
            const on = track.id === current?.id
            return (
              <li key={track.id} aria-current={on}>
                <button type="button" className="strip" onClick={() => player.play(tracks, i)}>
                  <b aria-hidden="true">{code(i)}</b>
                  <span className="skip">{on && playing ? t('pause') : t('play')}: </span>
                  <span>{track.title}</span>
                  <small>{track.artist}</small>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
