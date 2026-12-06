import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('service worker baixa os arquivos ignorando o cache do navegador', async () => {
  const handlers = {};
  let pedidos = null;
  const self = { addEventListener: (t, fn) => { handlers[t] = fn; }, skipWaiting: () => {} };
  const caches = { open: async () => ({ addAll: async (r) => { pedidos = r; } }) };
  // No celular o endereço relativo vem da página; aqui damos uma base fixa.
  class RequestComBase extends Request { constructor(u, o) { super(new URL(u, 'https://x/compras/'), o); } }
  new Function('self', 'caches', 'Request', readFileSync(new URL('../sw.js', import.meta.url), 'utf8'))(self, caches, RequestComBase);
  let p; handlers.install({ waitUntil: (x) => { p = x; } }); await p;
  assert.ok(pedidos.length > 10);
  assert.ok(pedidos.every((r) => r instanceof Request && r.cache === 'reload'), 'algum arquivo sem cache: reload');
});
