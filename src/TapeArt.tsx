import { useI18n } from './i18n.tsx'
import type { Side } from './mixtape.ts'

/** Círculo hecho de filas de píxeles. */
function disc(cx: number, cy: number, r: number) {
  let d = ''
  for (let y = -r; y <= r; y++) {
    const w = Math.round(Math.sqrt(r * r - y * y + r * 0.6))
    d += `M${cx - w} ${cy + y}h${w * 2}v1h-${w * 2}z`
  }
  return d
}

const REELS = [34, 66]

type Props = { title: string; to: string; from: string; color: number; side: Side; playing: boolean; /** De 0 a 1: cuánta cinta ha pasado. */ progress: number }

export function TapeArt({ title, to, from, color, side, playing, progress }: Props) {
  const { t } = useI18n()
  const packs = [14 - Math.round(progress * 8), 6 + Math.round(progress * 8)]
  const line = [to && `${t('to')} ${to}`, from && `${t('from')} ${from}`].filter(Boolean).join(' · ')
  return (
    // Con otra `key`, React lo monta de nuevo y se repite la animación de darle la vuelta.
    <div key={side} className={`tape land${color} ${playing ? 'playing' : ''}`}>
      <svg viewBox="0 0 100 64" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="var(--ink)" d="M2 0h96v2h2v60h-2v2h-96v-2h-2v-60h2z" />
        <path className="body" d="M2 2h96v60h-96z" />
        <path fill="var(--ink)" opacity="0.25" d="M2 60h96v2h-96zM96 2h2v58h-2z" />
        <path fill="var(--text)" d="M8 6h84v41h-84z" />
        <path className="body" d="M8 38h84v2h-84zM8 35h84v1h-84z" />
        <path fill="#c9bfe6" d="M12 18h76v1h-76z" />
        <path fill="var(--ink)" d="M20 21h60v18h-60z" />
        {/* La ventana recorta los rollos de cinta */}
        <svg x="21" y="22" width="58" height="16" viewBox="21 22 58 16">
          <path fill="#1d1538" d="M21 22h58v16h-58z" />
          {REELS.map((x, i) => (
            <path key={x} fill="#6b4030" d={disc(x, 30, packs[i])} />
          ))}
          {REELS.map((x) => (
            <g key={x} className="reel">
              <path fill="var(--text)" d={disc(x, 30, 5)} />
              <path fill="var(--ink)" d={`M${x - 1} 25h2v3h-2zM${x - 1} 33h2v3h-2zM${x - 5} 29h3v2h-3zM${x + 2} 29h3v2h-3z`} />
            </g>
          ))}
        </svg>
        <path fill="var(--ink)" d="M22 51h56v2h2v4h2v5h-64v-5h2v-4h2z" />
        <path fill="var(--panel)" d="M24 53h52v2h2v4h2v3h-60v-3h2v-4h2z" />
        <path fill="var(--ink)" d="M30 57h4v4h-4zM66 57h4v4h-4zM44 58h3v3h-3zM53 58h3v3h-3zM4 4h2v2h-2zM94 4h2v2h-2zM4 57h2v2h-2zM94 57h2v2h-2z" />
      </svg>
      <span className="tape-side">{side ? 'B' : 'A'}</span>
      <strong className="tape-title">{title || t('mixtape')}</strong>
      <span className="tape-line">{line}</span>
    </div>
  )
}
