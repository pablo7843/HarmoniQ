// Genera src/worldMap.ts: el mapa en píxeles y los países que tienen éxitos en iTunes.
//   npm i --no-save world-atlas topojson-client i18n-iso-countries
//   node scripts/world-map.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const iso = require('i18n-iso-countries')
const { feature } = require('topojson-client')
const atlas = JSON.parse(readFileSync(require.resolve('world-atlas/countries-50m.json')))

const WIDTH = 240
const [NORTH, SOUTH] = [79, -55.5]

// Proyección de Miller: agranda Europa, que si no serían cuatro píxeles.
const miller = (lat) => 1.25 * Math.log(Math.tan(Math.PI / 4 + (0.4 * lat * Math.PI) / 180))
const SCALE = WIDTH / (2 * Math.PI)
const HEIGHT = Math.round((miller(NORTH) - miller(SOUTH)) * SCALE)
const lonOf = (x) => (x / WIDTH) * 360 - 180
const latOf = (y) => ((Math.atan(Math.exp((miller(NORTH) - y / SCALE) / 1.25)) - Math.PI / 4) * 180) / (0.4 * Math.PI)
const xOf = (lon) => ((lon + 180) / 360) * WIDTH
const yOf = (lat) => (miller(NORTH) - miller(lat)) * SCALE

const inside = (ring, x, y) => {
  let odd = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd
  }
  return odd
}

// Rusia y Fiyi cruzan el meridiano 180: su contorno se sigue más allá en vez de dar la vuelta al mundo.
const unwrap = (ring) => {
  let shift = 0
  return ring.map(([lon, lat], i) => {
    if (i && lon - ring[i - 1][0] > 180) shift -= 360
    if (i && lon - ring[i - 1][0] < -180) shift += 360
    return [lon + shift, lat]
  })
}

const shapes = feature(atlas, atlas.objects.countries).features.flatMap(({ id, geometry }) => {
  const code = iso.numericToAlpha2(id) ?? '--'
  return (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).map((polygon) => {
    const rings = polygon.map(unwrap)
    const lons = rings[0].map((p) => p[0])
    const lats = rings[0].map((p) => p[1])
    return { code, rings, box: [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)] }
  })
})
const at = (lon, lat) => owner(lon, lat) ?? owner(lon + 360, lat) ?? owner(lon - 360, lat)
const owner = (lon, lat) =>
  shapes.find(({ rings, box }) => lon >= box[0] && lon <= box[2] && lat >= box[1] && lat <= box[3] && rings.reduce((odd, ring) => odd !== inside(ring, lon, lat), false))?.code

// Cada píxel es del país que más ocupa de él, y es mar si gana el mar.
const grid = Array.from({ length: HEIGHT }, (_, y) =>
  Array.from({ length: WIDTH }, (_, x) => {
    const votes = {}
    for (const dy of [0.17, 0.5, 0.83]) for (const dx of [0.17, 0.5, 0.83]) {
      const code = at(lonOf(x + dx), latOf(y + dy)) ?? ''
      votes[code] = (votes[code] ?? 0) + 1
    }
    return Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0]
  }),
)

const queue = Object.keys(iso.getAlpha2Codes())
const charts = []
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let code; (code = queue.pop()); ) {
      const response = await fetch(`https://itunes.apple.com/${code.toLowerCase()}/rss/topsongs/limit=20/json`, { signal: AbortSignal.timeout(15_000) })
      if (response.ok && (await response.json()).feed.entry) charts.push(code)
    }
  }),
)
charts.sort()

// Los que no llegan a un píxel (Singapur, Malta…) se quedan con el más cercano que no sea de otro así.
const taken = new Set()
for (const code of charts) {
  if (grid.some((row) => row.includes(code))) continue
  const box = shapes.filter((s) => s.code === code).map((s) => s.box).sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]))[0]
  if (!box) { console.log('Sin sitio en el mapa:', code); continue }
  const [cx, cy] = [xOf((box[0] + box[2]) / 2), yOf((box[1] + box[3]) / 2)]
  const cells = grid.flatMap((row, y) => row.map((owner, x) => ({ x, y, owner, d: Math.hypot(x + 0.5 - cx, y + 0.5 - cy) })))
  const alone = (owner) => charts.includes(owner) && grid.flat().filter((c) => c === owner).length < 3
  const { x, y } = cells.sort((a, b) => a.d - b.d).find((c) => !taken.has(`${c.x},${c.y}`) && !alone(c.owner))
  grid[y][x] = code
  taken.add(`${x},${y}`)
}

const path = (test) => {
  let d = ''
  grid.forEach((row, y) => {
    for (let x = 0; x < WIDTH; x++) {
      if (!test(row[x])) continue
      let end = x
      while (end < WIDTH && test(row[end]) && row[end] === row[x]) end++
      d += `M${x} ${y}h${end - x}v1h-${end - x}z`
      x = end - 1
    }
  })
  return d
}

// Cinco colores repartidos para que dos vecinos no compartan el suyo.
const near = Object.fromEntries(charts.map((code) => [code, new Set()]))
grid.forEach((row, y) =>
  row.forEach((code, x) => {
    for (const other of [row[x + 1], grid[y + 1]?.[x], grid[y + 1]?.[x + 1], grid[y + 1]?.[x - 1]])
      if (near[code] && near[other] && other !== code) near[code].add(other) && near[other].add(code)
  }),
)
const color = {}
for (const code of [...charts].sort((a, b) => near[b].size - near[a].size)) {
  const used = [...near[code]].map((other) => color[other])
  const free = [0, 1, 2, 3, 4].filter((c) => !used.includes(c))
  color[code] = free[code.charCodeAt(1) % free.length]
}

writeFileSync(
  'src/worldMap.ts',
  `// Generado por scripts/world-map.mjs con datos de Natural Earth (dominio público). No editar a mano.
export const MAP_WIDTH = ${WIDTH}
export const MAP_HEIGHT = ${HEIGHT}

/** Países con éxitos en iTunes, cada uno con su color y su dibujo. */
export const COUNTRIES: Record<string, [color: number, path: string]> = {
${charts.map((code) => `  ${code}: [${color[code]}, '${path((c) => c === code)}'],`).join('\n')}
}

/** El resto de la tierra. */
export const REST = '${path((c) => c && !charts.includes(c))}'
`,
)
console.log(`${charts.length} países, ${WIDTH}×${HEIGHT}`)
