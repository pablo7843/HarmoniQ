import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyse, BANDS, FPS } from '../src/levels.ts'

const RATE = 22050
const tone = (hz: number, seconds = 1) => Float32Array.from({ length: RATE * seconds }, (_, i) => Math.sin((2 * Math.PI * hz * i) / RATE))
const loudest = (hz: number) => {
  const frame = analyse(tone(hz), RATE)[10]
  return frame.indexOf(Math.max(...frame))
}

test('un tono grave enciende las primeras bandas y uno agudo las últimas', () => {
  assert.ok(loudest(60) <= 1)
  assert.equal(loudest(7000), BANDS - 1)
  assert.ok(loudest(60) < loudest(700) && loudest(700) < loudest(7000))
})

test('da un nivel de 0 a 1 por banda y fotograma', () => {
  const frames = analyse(tone(440, 2), RATE)
  assert.equal(frames.length, 2 * FPS)
  assert.ok(frames.every((frame) => frame.length === BANDS && frame.every((level) => level >= 0 && level <= 1)))
})

test('el silencio no enciende nada', () => {
  assert.ok(analyse(new Float32Array(RATE), RATE).flat().every((level) => level === 0))
})
