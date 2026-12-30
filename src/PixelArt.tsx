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
