import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hasChart, pickCountry } from '../src/countries.ts'

test('manda el país elegido, si tiene éxitos', () => {
  assert.equal(pickCountry('JP', 'es', ['es-ES']), 'JP')
  assert.equal(pickCountry('KR', 'es', ['es-ES']), 'ES')
  assert.ok(!hasChart('toString') && !hasChart(null))
})

test('sin elegir, el del navegador si es del idioma de la página', () => {
  assert.equal(pickCountry(null, 'es', ['es-MX']), 'MX')
  assert.equal(pickCountry(null, 'es', ['en-US', 'es-419']), 'ES')
  assert.equal(pickCountry(null, 'en', ['es-ES', 'en-GB']), 'GB')
  assert.equal(pickCountry(null, 'val', ['ca-ES-valencia']), 'ES')
})
