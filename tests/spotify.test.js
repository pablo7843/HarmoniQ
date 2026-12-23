// node --test
const { test } = require('node:test');
const assert = require('node:assert');
const handler = require('../api/spotify');

async function call(query, upstream) {
  const sent = [];
  global.fetch = async (url, options) => { sent.push({ url, options }); return upstream; };
  const out = { headers: {} };
  const res = {
    status(code) { out.code = code; return this; },
    json(body) { out.body = body; return this; },
    setHeader(name, value) { out.headers[name] = value; },
  };
  await handler({ query }, res);
  return { ...out, sent };
}

const ok = { ok: true, json: async () => ({ hola: 1 }) };

test('busca con el texto codificado y la clave solo en la cabecera', async () => {
  process.env.RAPIDAPI_KEY = 'clave-de-prueba';
  const r = await call({ q: 'rock & roll&limit=9999' }, ok);
  assert.equal(r.code, 200);
  const url = new URL(r.sent[0].url);
  assert.equal(url.searchParams.get('q'), 'rock & roll&limit=9999');
  assert.equal(url.searchParams.get('limit'), '20');
  assert.equal(r.sent[0].options.headers['X-RapidAPI-Key'], 'clave-de-prueba');
  assert.ok(!JSON.stringify(r.body).includes('clave-de-prueba'));
});

test('pide la letra por id y rechaza ids raros sin llamar fuera', async () => {
  process.env.RAPIDAPI_KEY = 'clave-de-prueba';
  assert.equal((await call({ id: '4uLU6hMCjMI75M1A2tKUQC' }, ok)).code, 200);
  for (const query of [{ id: '../search' }, { id: ['a', 'b'] }, { q: ' ' }, {}]) {
    const r = await call(query, ok);
    assert.equal(r.code, 400);
    assert.equal(r.sent.length, 0);
  }
});

test('un error de la API o la falta de clave no se guardan en caché', async () => {
  process.env.RAPIDAPI_KEY = 'clave-de-prueba';
  const mal = await call({ q: 'x' }, { ok: false });
  assert.equal(mal.code, 502);
  assert.deepEqual(mal.headers, {});
  delete process.env.RAPIDAPI_KEY;
  const sin = await call({ q: 'x' }, ok);
  assert.equal(sin.code, 500);
  assert.equal(sin.sent.length, 0);
});
