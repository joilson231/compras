import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comodosIniciais, naLista, colocarNaLista, colocarTodos, adicionarAoComodo, removerDoComodo } from '../js/core/casa.js';
import { novoEstado, adicionar } from '../js/core/lista.js';
import { normalizar } from '../js/core/texto.js';

test('Os de sempre vem primeiro e com os básicos', () => {
  const c = comodosIniciais();
  assert.deepEqual(c.map((x) => x.id), ['sempre', 'cozinha', 'despensa', 'geladeira', 'banheiro', 'lavanderia']);
  assert.deepEqual(c[0].itens, ['Arroz', 'Feijão', 'Café', 'Açúcar', 'Óleo', 'Papel higiênico']);
  assert.ok(c.slice(1).every((x) => x.itens.length >= 5));
});

test('estado novo já vem com os cômodos, e cada estado tem a sua cópia', () => {
  const a = novoEstado(), b = novoEstado();
  assert.equal(a.comodos[0].id, 'sempre');
  a.comodos[0].itens.push('X');
  assert.equal(b.comodos[0].itens.includes('X'), false);
});

test('colocar na lista e saber se está na lista', () => {
  const e = novoEstado();
  assert.equal(naLista(e, 'Detergente'), false);
  assert.equal(colocarNaLista(e, 'Detergente').repetido, false);
  assert.equal(naLista(e, 'DETERGENTE'), true);
});

test('colocar todos só conta os que entraram', () => {
  const e = novoEstado(); adicionar(e, 'cafe');
  assert.equal(colocarTodos(e, 'sempre'), 5);
  assert.equal(colocarTodos(e, 'sempre'), 0);
  assert.equal(naLista(e, 'CAFÉ'), true);
  assert.equal(e.itens.length, 6);
});

test('editar um cômodo não aceita vazio nem repetido', () => {
  const e = novoEstado();
  assert.equal(adicionarAoComodo(e, 'banheiro', 'Fio dental'), true);
  assert.equal(adicionarAoComodo(e, 'banheiro', 'fio Dental'), false);
  assert.equal(adicionarAoComodo(e, 'banheiro', '  '), false);
  removerDoComodo(e, 'banheiro', 'FIO DENTAL');
  assert.equal(e.comodos.find((c) => c.id === 'banheiro').itens.some((n) => normalizar(n) === 'fio dental'), false);
});
