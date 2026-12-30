import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseTracks } from '../src/itunes.ts'

const good = {
  trackId: 1,
  trackName: 'Song',
  artistName: 'Band',
  artworkUrl100: 'https://a/100x100bb.jpg',
  previewUrl: 'https://a/p.m4a',
  trackViewUrl: 'https://music.apple.com/x',
}

test('convierte un resultado y pide la carátula grande', () => {
  const [track] = parseTracks({ results: [good] })
  assert.equal(track.art, 'https://a/200x200bb.jpg')
  assert.equal(track.album, '')
})

test('descarta lo que no se puede reproducir o enlazar de forma segura', () => {
  const bad = [
    { ...good, previewUrl: undefined },
    { ...good, trackViewUrl: 'javascript:alert(1)' },
    { ...good, trackId: undefined },
  ]
  assert.deepEqual(parseTracks({ results: bad }), [])
})

test('una respuesta rara es un error', () => {
  assert.throws(() => parseTracks({}))
})
