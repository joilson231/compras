import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar, salvar } from '../js/data/armazem.js';
import { novoEstado, adicionar } from '../js/core/lista.js';

function guardaFalsa(ini = {}) {
  const m = new Map(Object.entries(ini));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

test('salvar e carregar devolvem o mesmo estado', () => {
  const g = guardaFalsa(); const e = novoEstado(); adicionar(e, 'Café');
  salvar(e, g);
  const c = carregar(g);
  assert.equal(c.itens[0].nome, 'Café'); assert.equal(c.seq, 1); assert.equal(c.memoria.cafe.nome, 'Café');
});

test('sem nada salvo começa com estado novo e os cômodos', () => {
  const e = carregar(guardaFalsa());
  assert.equal(e.itens.length, 0); assert.equal(e.comodos[0].id, 'sempre');
});

test('JSON quebrado não trava e é guardado à parte', () => {
  const g = guardaFalsa({ 'compras-mae': '{quebrado' });
  const e = carregar(g);
  assert.equal(e.itens.length, 0);
  assert.equal(g.getItem('compras-mae-quebrado'), '{quebrado');
});

test('dado sem versão também vai para o lado', () => {
  const g = guardaFalsa({ 'compras-mae': '[1,2]' });
  assert.equal(carregar(g).itens.length, 0);
  assert.equal(g.getItem('compras-mae-quebrado'), '[1,2]');
});

test('campo que falta ganha o padrão', () => {
  const g = guardaFalsa({ 'compras-mae': JSON.stringify({ versao: 1, itens: [] }) });
  const e = carregar(g);
  assert.deepEqual(e.compras, []); assert.equal(e.comodos.length, 6); assert.deepEqual(e.memoria, {});
});

test('sem localStorage (navegador bloqueado) não trava', () => {
  const quebrada = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } };
  assert.equal(carregar(quebrada).itens.length, 0);
  assert.doesNotThrow(() => salvar(novoEstado(), quebrada));
});
