import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novoEstado, adicionar, remover, marcar, mudarQtd, definirPreco, terminarCompra, resumoTerminar, sugestoes, esquecer } from '../js/core/lista.js';
import { porMes } from '../js/core/gastos.js';

test('terminar compra tira marcados, guarda último preço e registra a compra', () => {
  const e = novoEstado();
  const l = adicionar(e, 'Leite').item; mudarQtd(e, l.id, 2); definirPreco(e, l.id, 530); marcar(e, l.id, true);
  const c = adicionar(e, 'Café').item; e.memoria.cafe.ultimoPreco = 1890; marcar(e, c.id, true);
  adicionar(e, 'Tomate');
  assert.deepEqual(resumoTerminar(e), { itens: 2, total: 1590 });
  const r = terminarCompra(e, new Date('2026-12-10T15:00:00'));
  assert.deepEqual(r, { itens: 2, total: 1590 });
  assert.deepEqual(e.itens.map((i) => i.nome), ['Tomate']);
  assert.equal(e.memoria.leite.ultimoPreco, 530);
  assert.equal(e.memoria.cafe.ultimoPreco, 1890);
  assert.deepEqual(e.compras, [{ data: new Date('2026-12-10T15:00:00').toISOString(), total: 1590, itens: 2 }]);
});

test('terminar sem nada marcado não registra compra', () => {
  const e = novoEstado(); adicionar(e, 'Tomate');
  assert.deepEqual(terminarCompra(e), { itens: 0, total: 0 });
  assert.equal(e.compras.length, 0); assert.equal(e.itens.length, 1);
});

test('sugestões: começo primeiro, sem acento, sem as da lista e sem as esquecidas', () => {
  const e = novoEstado();
  for (const n of ['Café', 'Açúcar', 'Pão de queijo', 'Cafeteira', 'Bolacha de café', 'Caqui']) { const { item } = adicionar(e, n); remover(e, item.id); }
  adicionar(e, 'Caqui');
  assert.deepEqual(sugestoes(e, 'caf'), ['Café', 'Cafeteira', 'Bolacha de café']);
  esquecer(e, 'Cafeteira');
  assert.deepEqual(sugestoes(e, 'CAF'), ['Café', 'Bolacha de café']);
  assert.deepEqual(sugestoes(e, ''), []);
  assert.deepEqual(sugestoes(e, '  '), []);
  adicionar(e, 'cafeteira'); assert.equal(e.memoria.cafeteira.oculto, undefined);
});

test('sugestões param em 5', () => {
  const e = novoEstado();
  for (const n of ['Pão', 'Pão de forma', 'Pão de queijo', 'Pão francês', 'Pão doce', 'Pão sírio', 'Pão integral']) { const { item } = adicionar(e, n); remover(e, item.id); }
  assert.equal(sugestoes(e, 'pao').length, 5);
});

test('gastos por mês usam a hora local', () => {
  const dez = new Date(2026, 11, 31, 23, 30).toISOString();
  const nov = new Date(2026, 10, 5, 10, 0).toISOString();
  const dez2 = new Date(2026, 11, 2, 9, 0).toISOString();
  const m = porMes([{ data: nov, total: 41200, itens: 20 }, { data: dez2, total: 10000, itens: 5 }, { data: dez, total: 29820, itens: 12 }]);
  assert.deepEqual(m.map((x) => [x.mes, x.rotulo, x.total, x.compras.length]), [['2026-12', 'Dez/2026', 39820, 2], ['2026-11', 'Nov/2026', 41200, 1]]);
  assert.equal(m[0].compras[0].data, dez);
  assert.deepEqual(porMes([]), []);
});
