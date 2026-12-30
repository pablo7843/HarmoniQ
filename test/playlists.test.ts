import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Track } from '../src/itunes.ts'
import { parsePlaylists, parseShare, playlistsReducer, shareQuery, type Action, type Playlist } from '../src/playlists.ts'

const track = (id: number): Track => ({ id, title: 't', artist: 'a', album: '', art: '', preview: 'https://a/p', url: 'https://a/u' })
const run = (...actions: Action[]) => actions.reduce(playlistsReducer, [] as Playlist[])
const ids = (lists: Playlist[]) => lists[0].tracks.map((t) => t.id)
const create: Action = { type: 'create', id: 'x', name: ' Mía ', tracks: [track(1), track(2), track(3)] }

test('crear recorta el nombre y no admite uno vacío', () => {
  assert.equal(run(create)[0].name, 'Mía')
  assert.deepEqual(run({ type: 'create', id: 'y', name: '  ' }), [])
  assert.equal(run(create, { type: 'rename', id: 'x', name: ' ' })[0].name, 'Mía')
})

test('una canción no entra dos veces', () => {
  assert.deepEqual(ids(run(create, { type: 'add', id: 'x', track: track(1) })), [1, 2, 3])
})

test('mover, quitar y borrar', () => {
  assert.deepEqual(ids(run(create, { type: 'move', id: 'x', trackId: 3, delta: -1 })), [1, 3, 2])
  assert.deepEqual(ids(run(create, { type: 'move', id: 'x', trackId: 1, delta: -1 })), [1, 2, 3])
  assert.deepEqual(ids(run(create, { type: 'remove', id: 'x', trackId: 2 })), [1, 3])
  assert.deepEqual(run(create, { type: 'delete', id: 'x' }), [])
})

test('lo guardado se valida', () => {
  assert.deepEqual(parsePlaylists(null), [])
  assert.equal(parsePlaylists('{roto'), null)
  assert.equal(parsePlaylists('{}'), null)
  const stored = JSON.stringify([{ id: 'x', name: 'n', tracks: [track(1), { ...track(2), url: 'javascript:1' }] }])
  assert.deepEqual(ids(parsePlaylists(stored)!), [1])
})

test('el enlace compartido va y vuelve, con cada canción en su tienda', () => {
  const from = (id: number, store: string) => ({ ...track(id), url: `https://music.apple.com/${store}/album/x/1?i=${id}` })
  const query = shareQuery({ id: 'x', name: 'Mía', tracks: [from(1, 'es'), from(2, 'jp'), from(3, 'es')] })
  assert.match(query, /ids=1\.JP2\.3$/)
  assert.deepEqual(parseShare(new URLSearchParams(query)), {
    name: 'Mía',
    songs: [{ id: 1, country: 'ES' }, { id: 2, country: 'JP' }, { id: 3, country: 'ES' }],
  })
})

test('los enlaces de la versión anterior siguen valiendo', () => {
  assert.deepEqual(parseShare(new URLSearchParams('n=a&c=ES&ids=1.2'))?.songs, [{ id: 1, country: 'ES' }, { id: 2, country: 'ES' }])
})

test('un enlace manipulado se rechaza', () => {
  for (const query of ['', 'n=a&c=ES&ids=1.x', 'n=a&c=ES&ids=JPN1', 'n=a&c=es&ids=1', 'c=ES&ids=1', `n=a&c=ES&ids=${Array.from({ length: 201 }, (_, i) => i).join('.')}`])
    assert.equal(parseShare(new URLSearchParams(query)), null)
})
