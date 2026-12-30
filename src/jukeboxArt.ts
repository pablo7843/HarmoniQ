import { BANDS } from './levels.ts'

export const WIDTH = 150
export const HEIGHT = 190
export const SLOTS = 20

export type Scene = {
  /** Segundos, para lo que se mueve solo. */
  t: number
  playing: boolean
  levels: number[]
  /** Hueco del disco puesto y del anterior; `null` es ninguno. */
  slot: number | null
  before: number | null
  /** De 0 a 1: cuánto lleva el brazo cambiando el disco. */
  change: number
  /** De 0 a 1: cuánto ha caído la moneda. */
  coin: number
  cover: HTMLImageElement | null
  coverBefore: HTMLImageElement | null
}

const INK = '#0b0716'
const PANEL = '#2a2048'
const LINE = '#4a3a78'
const PINK = '#ff5fa2'
const WINE = '#a3305f'
const YELLOW = '#ffd166'
const TEAL = '#4ee1c1'
const TEXT = '#f4efff'
const NEON = [PINK, YELLOW, TEAL]

const CX = 75
const ARCH = 72 // centro del arco
const PLATTER = 60 // centro del disco puesto
const FLOOR = 102 // borde de abajo de la ventana
const DISC = 21

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const ease = (value: number) => clamp(value) ** 2 * (3 - 2 * clamp(value))
const mix = (from: number, to: number, k: number) => from + (to - from) * k
const slotX = (slot: number) => CX - 38 + slot * 4

export function draw(ctx: CanvasRenderingContext2D, scene: Scene) {
  const { t, playing, levels, slot, before, change, coin, cover, coverBefore } = scene
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  const half = (r: number, y: number) => (y < ARCH ? Math.round(Math.sqrt(Math.max(0, r * r - (ARCH - y) ** 2))) : r)
  /** Silueta de la máquina: medio círculo y dos lados rectos. */
  const arch = (r: number, bottom: number, color: string | ((y: number) => string)) => {
    for (let y = ARCH - r + 1; y < bottom; y++) rect(CX - half(r, y), y, half(r, y) * 2, 1, typeof color === 'string' ? color : color(y))
  }
  /** Tubo de neón: bandas de color que suben, más vivas cuanto más suena. */
  const neon = (r: number, speed: number, level: number) => {
    arch(r, 180, (y) => NEON[(((Math.floor((y + t * speed) / 14) % 3) + 3) % 3)])
    ctx.globalAlpha = 0.55 * (1 - level)
    arch(r, 180, INK)
    ctx.globalAlpha = 1
  }
  const bass = (levels[0] + levels[1] + levels[2]) / 3
  const mids = (levels[4] + levels[5] + levels[6]) / 3
  const treble = (levels[9] + levels[10] + levels[11]) / 3

  ctx.clearRect(0, 0, WIDTH, HEIGHT)
  ctx.imageSmoothingEnabled = false

  // Resplandor, mueble y neones, de fuera hacia dentro
  ctx.globalAlpha = 0.1 + bass * 0.35
  arch(71, 186, PINK)
  ctx.globalAlpha = 1
  arch(68, 186, INK)
  rect(CX - 71, 180, 142, 8, INK)
  rect(CX - 69, 181, 138, 5, WINE)
  arch(66, 181, WINE)
  arch(65, 181, '#c94a80')
  arch(62, 181, INK)
  neon(61, 14, 0.35 + bass * 0.65)
  arch(55, 181, INK)
  neon(54, -20, 0.35 + mids * 0.65)
  // Burbujas dentro del tubo de fuera
  for (let i = 0; i < 14; i++) {
    const y = 178 - ((t * (9 + (i % 4) * 3) + i * 37) % 108)
    rect(CX + (i % 2 ? 57 : -59) + (i % 3) - 1, y, 2, 2, TEXT)
  }
  arch(49, 181, INK)
  arch(47, 181, PANEL)

  // Ventana
  arch(43, FLOOR + 2, INK)
  arch(41, FLOOR, '#1d1538')
  ctx.save()
  ctx.beginPath()
  ctx.rect(CX - 41, ARCH - 41, 82, FLOOR - ARCH + 41)
  ctx.clip()
  for (let i = -2; i <= 2; i++) rect(CX + i * 14 - 1, 31, 2, 72, '#261c48')

  // El disco va del estante al plato; `k` es 0 en el estante y 1 puesto.
  const carry = (at: number, k: number, picture: HTMLImageElement | null) => {
    const x = mix(slotX(at) + 1, CX, ease((k - 0.25) / 0.4))
    const y = mix(FLOOR + 14, PLATTER, ease(k / 0.35))
    const turn = mix(0.06, 1, ease((k - 0.65) / 0.35)) // de canto a de frente
    rect(x - 1, y, 3, FLOOR - y, '#b9acd9')
    rect(x - 1, y, 1, FLOOR - y, TEXT)
    for (let row = -DISC; row <= DISC; row++) {
      const w = Math.max(1, Math.round(Math.sqrt(DISC * DISC - row * row + DISC * 0.6) * turn))
      rect(x - w, y + row, w * 2 + 1, 1, '#05030b')
      const ring = Math.abs(row) < 16 ? Math.round(Math.sqrt(256 - row * row) * turn) : 0
      if (ring) for (const side of [-ring, ring]) rect(x + side, y + row, 1, 1, PANEL)
    }
    const angle = playing ? Math.floor(t * 9) / 16 * Math.PI * 2 : 0
    for (let r = 10; r < 20; r++)
      for (const a of [angle, angle + Math.PI]) for (const da of [-0.12, 0.12]) rect(x + Math.cos(a + da) * r * turn, y + Math.sin(a + da) * r, 1, 1, LINE)
    ctx.save()
    ctx.translate(Math.round(x) + 0.5, Math.round(y) + 0.5)
    ctx.scale(turn, 1)
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.arc(0, 0, 9, 0, Math.PI * 2)
    ctx.clip()
    ctx.fillStyle = NEON[at % 3]
    ctx.fillRect(-9, -9, 18, 18)
    if (picture?.complete && picture.naturalWidth) ctx.drawImage(picture, -9, -9, 18, 18)
    ctx.restore()
    rect(x - 1, y - 1, 3, 3, TEXT)
  }
  if (before !== null && change < 0.4) carry(before, 1 - change / 0.4, coverBefore)
  else if (slot !== null && change >= 0.45) carry(slot, (change - 0.45) / 0.55, cover)
  else rect(mix(before === null ? CX : slotX(before), slot === null ? CX : slotX(slot), ease((change - 0.4) / 0.05)) - 1, FLOOR - 16, 3, 16, '#b9acd9')

  // Estante: el hueco del disco que está fuera se queda vacío.
  for (let i = 0; i < SLOTS; i++) {
    const out = (i === before && change < 0.4) || (i === slot && change >= 0.45)
    if (!out) {
      rect(slotX(i), FLOOR - 13, 3, 11, NEON[i % 3])
      rect(slotX(i), FLOOR - 13, 1, 11, '#05030b')
    }
  }
  rect(CX - 41, FLOOR - 4, 82, 4, WINE)
  // Reflejo del cristal
  ctx.globalAlpha = 0.07
  for (let y = 0; y < 72; y++) rect(CX + 26 - y / 2, 31 + y, 9, 1, TEXT)
  ctx.globalAlpha = 1
  ctx.restore()

  // Botonera y ranura
  for (let i = 0; i < 4; i++)
    for (const side of [-1, 1]) {
      const x = CX + side * (17 + i * 7) - 2
      rect(x, 111, 5, 6, INK)
      rect(x, 110, 5, 5, playing && levels[i * 3] > 0.6 ? TEXT : NEON[i % 3])
    }
  rect(CX - 9, 106, 18, 15, INK)
  rect(CX - 8, 107, 16, 13, coin > 0.8 && coin < 1 ? TEXT : YELLOW)
  rect(CX - 1, 109, 2, 9, INK)
  if (coin < 0.8) {
    const w = Math.max(1, Math.round(Math.abs(Math.cos(coin * 14)) * 6))
    const y = mix(20, 113, (coin / 0.8) ** 2)
    for (let row = -6; row <= 6; row++) {
      const r = Math.round((Math.sqrt(40 - row * row) / 6.3) * w)
      rect(CX - r - 1, y + row, r * 2 + 2, 1, INK)
      if (Math.abs(row) < 6) rect(CX - r, y + row, r * 2, 1, Math.abs(row) < 3 ? '#fff3c4' : YELLOW)
    }
  }

  // Altavoz: el ecualizador de lo que suena
  rect(CX - 39, 126, 78, 50, INK)
  for (let band = 0; band < BANDS; band++) {
    const lit = Math.round(levels[band] * 11)
    for (let i = 0; i < 11; i++) rect(CX - 36 + band * 6, 171 - i * 4, 5, 3, i >= lit ? '#1d1538' : i > 7 ? PINK : i > 4 ? YELLOW : TEAL)
  }

  // Notas que se escapan por arriba
  if (playing)
    for (let i = 0; i < 4; i++) {
      const life = (t * 0.35 + i / 4) % 1
      const x = (i % 2 ? 133 : 8) + Math.round(Math.sin(life * 9 + i) * 3)
      const y = 46 - life * 44
      ctx.globalAlpha = Math.min(1, (1 - life) * 2) * (0.5 + treble / 2)
      rect(x, y + 6, 4, 3, NEON[i % 3])
      rect(x + 3, y, 1, 7, NEON[i % 3])
      rect(x + 3, y, 4, 2, NEON[i % 3])
      ctx.globalAlpha = 1
    }
}
