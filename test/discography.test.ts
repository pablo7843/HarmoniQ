import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseAlbum, parseArtist } from '../src/discography.ts'

const artist = { wrapperType: 'artist', artistName: 'Band', primaryGenreName: 'Pop', artistLinkUrl: 'https://music.apple.com/es/artist/x/9' }
const record = (id: number, name: string, extra = {}) => ({
  wrapperType: 'collection',
  collectionId: id,
  collectionName: name,
  artistName: 'Band',
  artistId: 9,
  trackCount: 10,
  releaseDate: '2001-05-01T07:00:00Z',
  collectionExplicitness: 'notExplicit',
  collectionViewUrl: `https://music.apple.com/es/album/x/${id}`,
  ...extra,
})

test('ordena del más nuevo al más viejo y separa los sencillos', () => {
  const found = parseArtist({ results: [artist, record(1, 'Uno'), record(2, 'Dos - Single', { releaseDate: '2020-01-01T00:00:00Z' })] })!
  assert.deepEqual(found.albums.map((a) => [a.title, a.single, a.year]), [['Dos', true, '2020'], ['Uno', false, '2001']])
})

test('de los repetidos deja el que no está censurado y el más completo', () => {
  const results = [
    artist,
    record(1, 'Folk', { collectionExplicitness: 'cleaned', trackCount: 20 }),
    record(2, 'folk', { collectionExplicitness: 'explicit' }),
    record(3, 'Folk', { collectionExplicitness: 'explicit', trackCount: 16 }),
    record(4, 'Folk - Single'),
  ]
  assert.deepEqual(parseArtist({ results })!.albums.map((a) => a.id).sort(), [3, 4])
})

test('un disco trae sus canciones con fragmento', () => {
  const song = { wrapperType: 'track', trackId: 5, trackName: 'Song', artistId: 9, previewUrl: 'https://a/p', trackViewUrl: 'https://music.apple.com/es/album/x/1?i=5' }
  const found = parseAlbum({ results: [record(1, 'Uno'), song, { ...song, trackId: 6, previewUrl: undefined }] })!
  assert.equal(found.album.title, 'Uno')
  assert.deepEqual(found.tracks.map((t) => [t.id, t.artistId]), [[5, 9]])
})

test('lo que Apple no encuentra es null, y una respuesta rara es un error', () => {
  assert.equal(parseArtist({ results: [] }), null)
  assert.equal(parseAlbum({ results: [] }), null)
  assert.throws(() => parseArtist({}))
})
