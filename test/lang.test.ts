import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LANGS, messages, pickLang } from '../src/lang.ts'

test('la elección guardada manda sobre el navegador', () => {
  assert.equal(pickLang('val', ['en-US']), 'val')
})

test('sin elección válida, sale del navegador', () => {
  assert.equal(pickLang(null, ['ca-ES']), 'val')
  assert.equal(pickLang('fr', ['es-ES', 'en']), 'es')
  assert.equal(pickLang(null, ['fr-FR', 'en-GB']), 'en')
  assert.equal(pickLang(null, ['de']), 'en')
})

test('ningún texto queda vacío', () => {
  for (const lang of LANGS) for (const text of Object.values(messages[lang])) assert.ok(text.trim())
})
