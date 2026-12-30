import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Track } from '../src/itunes.ts'
import { emptyQueue, queueReducer } from '../src/queue.ts'

const track = (id: number) => ({ id }) as Track
const playing = queueReducer(emptyQueue, { type: 'play', tracks: [track(1), track(2), track(3)], index: 1 })
const ids = (queue: typeof playing) => queue.entries.map((e) => e.track.id)

test('añadir va al final y cada entrada tiene su clave', () => {
  const queue = queueReducer(playing, { type: 'add', track: track(1) })
  assert.deepEqual(ids(queue), [1, 2, 3, 1])
  assert.equal(new Set(queue.entries.map((e) => e.key)).size, 4)
})

test('quitar una anterior no cambia la que suena', () => {
  const queue = queueReducer(playing, { type: 'remove', index: 0 })
  assert.equal(queue.entries[queue.index].track.id, 2)
})

test('la que suena no se puede quitar', () => {
  assert.equal(queueReducer(playing, { type: 'remove', index: 1 }), playing)
})

test('saltar fuera de la cola no hace nada', () => {
  assert.equal(queueReducer(playing, { type: 'jump', index: 3 }), playing)
  assert.equal(queueReducer(playing, { type: 'jump', index: -1 }), playing)
})
