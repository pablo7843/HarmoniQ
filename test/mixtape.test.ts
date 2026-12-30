import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Track } from '../src/itunes.ts'
import { emptyTape, giftHash, MAX_SIDE, moveTrack, parseGift, parseTape, record, removeTrack, switchSide, type Tape } from '../src/mixtape.ts'

const track = (id: number, store = 'es'): Track => ({ id, title: 't', artist: 'a', album: '', art: '', preview: 'https://a/p', url: `https://music.apple.com/${store}/album/x/1?i=${id}` })
const many = (count: number, from = 1) => Array.from({ length: count }, (_, i) => track(from + i))
const ids = (tape: Tape) => tape.sides.map((side) => side.map((t) => t.id))

test('reparte las canciones entre las dos caras, sin repetir', () => {
  const tape = record(emptyTape, many(5))
  assert.deepEqual(ids(tape), [[1, 2, 3], [4, 5]])
  assert.deepEqual(ids(record(tape, [track(2), track(6), track(6)])), [[1, 2, 3], [4, 5, 6]])
})

test('no caben más de 15 por cara', () => {
  const full = record(emptyTape, many(40))
  assert.deepEqual(full.sides.map((side) => side.length), [MAX_SIDE, MAX_SIDE])
  assert.equal(switchSide(full, 0, 0), full)
  // Con una cara llena y la otra vacía, lo nuevo va a la vacía.
  const lopsided = { ...emptyTape, sides: [many(15), []] } as Tape
  assert.deepEqual(ids(record(lopsided, [track(99)]))[1], [99])
})

test('ordenar, quitar y pasar a la otra cara', () => {
  const tape = record(emptyTape, many(4))
  assert.deepEqual(ids(moveTrack(tape, 0, 0, 1)), [[2, 1], [3, 4]])
  assert.equal(moveTrack(tape, 0, 0, -1), tape)
  assert.deepEqual(ids(removeTrack(tape, 1, 0)), [[1, 2], [4]])
  assert.deepEqual(ids(switchSide(tape, 0, 1)), [[1], [3, 4, 2]])
})

test('el regalo va y vuelve en el enlace, con acentos, saltos de línea y tiendas distintas', () => {
  const tape: Tape = { title: 'Verano ☀ & más', to: 'Alba', from: 'Íñigo', note: 'Línea 1\nLínea #2 = 100 %', color: 3, sides: [[track(1), track(2, 'jp')], [track(3)]] }
  assert.deepEqual(parseGift(giftHash(tape)), {
    ...tape,
    sides: [[{ id: 1, country: 'ES' }, { id: 2, country: 'JP' }], [{ id: 3, country: 'ES' }]],
  })
  const onlyB = parseGift(giftHash({ ...emptyTape, sides: [[], [track(3)]] }))
  assert.deepEqual(onlyB?.sides, [[], [{ id: 3, country: 'ES' }]])
})

test('un regalo manipulado se rechaza o se recorta', () => {
  for (const hash of ['', '#c=ES', '#c=ES&a=x', '#c=es&a=1', '#a=1', `#c=ES&a=${many(16).map((t) => t.id).join('.')}`]) assert.equal(parseGift(hash), null)
  const long = parseGift(`#c=ES&a=1&color=99&note=${'x'.repeat(999)}`)!
  assert.equal(long.note.length, 300)
  assert.equal(long.color, 0)
})

test('el borrador se valida', () => {
  const tape = record({ ...emptyTape, title: 'Mía' }, many(3))
  assert.deepEqual(parseTape(JSON.stringify(tape)), tape)
  assert.deepEqual(parseTape(JSON.stringify({ ...tape, sides: [[{ id: 1, url: 'javascript:1' }], []] })).sides, [[], []])
  for (const raw of [null, '{roto', '{}', '[]', '{"sides":[[]]}']) assert.deepEqual(parseTape(raw).sides, [[], []])
})
