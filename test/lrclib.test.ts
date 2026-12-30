import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickLyrics, simplify } from '../src/lrclib.ts'

test('quita las coletillas del título sin dejarlo vacío', () => {
  assert.equal(simplify('Song (Remastered 2011)'), 'Song')
  assert.equal(simplify('Song [feat. Alguien] - Single Version'), 'Song')
  assert.equal(simplify('Twenty-One - Part Two'), 'Twenty-One - Part Two')
  assert.equal(simplify('(Intro)'), '(Intro)')
})

test('elige la letra antes que el aviso de instrumental', () => {
  assert.deepEqual(pickLyrics([{ instrumental: true }, { plainLyrics: ' a\nb ' }]), { instrumental: false, text: 'a\nb' })
  assert.deepEqual(pickLyrics([{ instrumental: true, plainLyrics: null }]), { instrumental: true })
  assert.equal(pickLyrics([]), null)
  assert.throws(() => pickLyrics({}))
})
