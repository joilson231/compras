import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizar, parsePreco, brl, uid } from '../js/core/texto.js';

test('normalizar tira acento, caixa e espaços extras', () => {
  assert.equal(normalizar('  Sabão   em PÓ '), 'sabao em po');
  assert.equal(normalizar('Café'), 'cafe');
});

test('parsePreco aceita o jeito brasileiro e variações', () => {
  for (const [t, c] of [['5,30', 530], ['5.30', 530], ['R$ 5,30', 530], ['5', 500], ['5,3', 530], ['1.234,56', 123456], ['0', 0], [' 19,9 ', 1990]])
    assert.equal(parsePreco(t), c, t);
});

test('parsePreco recusa o que não é preço', () => {
  for (const t of ['', '   ', 'abc', '-3', '5,30,1', null, undefined]) assert.equal(parsePreco(t), null, String(t));
});

test('brl formata centavos', () => {
  assert.equal(brl(530).replace(/\s/g, ' '), 'R$ 5,30');
  assert.equal(brl(123456).replace(/\s/g, ' '), 'R$ 1.234,56');
});

test('uid gera ids diferentes', () => {
  assert.notEqual(uid(), uid());
});
