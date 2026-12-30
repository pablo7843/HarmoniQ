// Dibujos propios: cada letra es un píxel y cada color sale de una variable CSS.
const COLORS: Record<string, string> = {
  k: 'var(--ink)',
  p: 'var(--pink)',
  y: 'var(--yellow)',
  t: 'var(--teal)',
  w: 'var(--text)',
  d: 'var(--panel)',
}

const CASSETTE = [
  '.kkkkkkkkkkkkkkkkkkkkkkkk.',
  'kppppppppppppppppppppppppk',
  'kpkppppppppppppppppppppkpk',
  'kppwwwwwwwwwwwwwwwwwwwwppk',
  'kppwyyyyyyyyyyyyyyyyyywppk',
  'kppwttttttttttttttttttwppk',
  'kppwwwkkkwwwwwwwwkkkwwwppk',
  'kppwwkdwdkddddddkdwdkwwppk',
  'kppwwkwwwkddddddkwwwkwwppk',
  'kppwwkdwdkddddddkdwdkwwppk',
  'kppwwwkkkwwwwwwwwkkkwwwppk',
  'kppwwwwwwwwwwwwwwwwwwwwppk',
  'kppppppppppppppppppppppppk',
  'kpppppkkkkkkkkkkkkkkpppppk',
  'kpkppkddkddddddddkddkppkpk',
  '.kkkkkkkkkkkkkkkkkkkkkkkk.',
]

export function Cassette() {
  return (
    <svg className="cassette" viewBox={`0 0 ${CASSETTE[0].length} ${CASSETTE.length}`} shapeRendering="crispEdges" aria-hidden="true">
      {CASSETTE.flatMap((row, y) =>
        [...row].map((c, x) => c !== '.' && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={COLORS[c]} />),
      )}
    </svg>
  )
}

export function Equalizer() {
  return (
    <span className="equalizer" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  )
}

const ICONS = {
  heart: 'M1 2h1V1h2v1h1V1h2v1h1v3H7v1H6v1H5v1H3V7H2V6H1V5H0V2z',
  up: 'M3 1h2v1h1v1h1v1h1v1H5v3H3V5H0V4h1V3h1V2h1z',
  down: 'M3 1h2v3h3v1H7v1H6v1H5v1H3V7H2V6H1V5H0V4h3z',
  play: 'M2 1h1v1h2v1h1v1h1v2H6v1H5v1H3v1H2z',
  pause: 'M1 1h2v7H1zM5 1h2v7H5z',
  previous: 'M1 1h1v7H1zM7 1v7H6V7H5V6H4V5H3V4h1V3h1V2h1V1z',
  next: 'M6 1h1v7H6zM1 1h1v1h1v1h1v1h1v1H4v1H3v1H2v1H1z',
  add: 'M3 1h2v2h2v2H5v2H3V5H1V3h2z',
  swap: 'M5 0h1v1h1v1h1v1H7v1H6v1H5V4H0V2h5zM2 4h1v1h5v2H3v1H2V7H1V6H0V5h2z',
  close: 'M1 1h2v1h1v1h1V2h1V1h1v2H6v1H5v1h1v1h1v2H5V7H4V6H3v1H2v1H1V6h1V5h1V4H2V3H1z',
}

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 8 9" width="16" height="18" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}
