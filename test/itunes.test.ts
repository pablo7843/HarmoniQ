import assert from 'node:assert/strict'
import { test } from 'node:test'
import { albumPath, artistPath, parseChart, parseTracks } from '../src/itunes.ts'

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
  'im:artist': { label: 'Band', attributes: { href: 'https://music.apple.com/es/artist/band/99?uo=2' } },
  'im:collection': { 'im:name': { label: 'Album' } },
  'im:image': [{ label: 'https://a/55x55bb.png' }, { label: 'https://a/170x170bb.png' }],
  id: { label: 'https://music.apple.com/x', attributes: { 'im:id': '7' } },
  link: [{ attributes: { rel: 'alternate', href: 'https://a' } }, { attributes: { rel: 'enclosure', href: 'https://a/p.m4a' } }],
}

test('lee la lista de éxitos', () => {
  const track = { id: 7, title: 'Song', artist: 'Band', artistId: 99, album: 'Album', art: 'https://a/200x200bb.png', preview: 'https://a/p.m4a', url: 'https://music.apple.com/x' }
  assert.deepEqual(parseChart({ feed: { entry: [hit, { ...hit, link: hit.link[0] }] } }), [track])
  assert.deepEqual(parseChart({ feed: { entry: hit } }), [track])
})

test('un país sin éxitos es una lista vacía, no un error', () => {
  assert.deepEqual(parseChart({ feed: {} }), [])
  assert.throws(() => parseChart({}))
})

test('el artista y el disco salen de la canción, en su tienda', () => {
  const [track] = parseTracks({ results: [{ ...good, artistId: 9, trackViewUrl: 'https://music.apple.com/jp/album/x/123?i=1' }] })
  assert.equal(artistPath(track), '/artist/9?c=JP')
  assert.equal(albumPath(track), '/album/123?c=JP')
  const [old] = parseTracks({ results: [good] })
  assert.equal(artistPath(old), undefined)
  assert.equal(albumPath(old), undefined)
})
