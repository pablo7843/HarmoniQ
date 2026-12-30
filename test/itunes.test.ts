import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseChart, parseTracks } from '../src/itunes.ts'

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

const hit = {
  'im:name': { label: 'Song' },
  'im:artist': { label: 'Band' },
  'im:collection': { 'im:name': { label: 'Album' } },
  'im:image': [{ label: 'https://a/55x55bb.png' }, { label: 'https://a/170x170bb.png' }],
  id: { label: 'https://music.apple.com/x', attributes: { 'im:id': '7' } },
  link: [{ attributes: { rel: 'alternate', href: 'https://a' } }, { attributes: { rel: 'enclosure', href: 'https://a/p.m4a' } }],
}

test('lee la lista de éxitos', () => {
  const track = { id: 7, title: 'Song', artist: 'Band', album: 'Album', art: 'https://a/200x200bb.png', preview: 'https://a/p.m4a', url: 'https://music.apple.com/x' }
  assert.deepEqual(parseChart({ feed: { entry: [hit, { ...hit, link: hit.link[0] }] } }), [track])
  assert.deepEqual(parseChart({ feed: { entry: hit } }), [track])
})

test('un país sin éxitos es una lista vacía, no un error', () => {
  assert.deepEqual(parseChart({ feed: {} }), [])
  assert.throws(() => parseChart({}))
})
