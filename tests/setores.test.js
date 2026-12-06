import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SETORES, DICIONARIO, setorDe } from '../js/core/setores.js';

test('reconhece itens comuns, com acento, plural e várias palavras', () => {
  const m = {};
  assert.equal(setorDe('Detergente', m), 'limpeza');
  assert.equal(setorDe('sabao em po', m), 'limpeza');
  assert.equal(setorDe('Tomates', m), 'hortifruti');
  assert.equal(setorDe('Papel Higiênico', m), 'higiene');
  assert.equal(setorDe('Arroz Tio João 5kg', m), 'mercearia');
  assert.equal(setorDe('Leite desnatado', m), 'laticinios');
  assert.equal(setorDe('Polenguinho', m), 'outros');
});

test('a escolha dela tem prioridade', () => {
  assert.equal(setorDe('Polenguinho', { polenguinho: { nome: 'Polenguinho', setor: 'laticinios' } }), 'laticinios');
});

test('setores na ordem certa', () => {
  assert.deepEqual(SETORES.map((s) => s.id), ['mercearia', 'hortifruti', 'carnes', 'laticinios', 'limpeza', 'higiene', 'bebidas', 'outros']);
});

test('todo setor do dicionário existe e há pelo menos 150 palavras', () => {
  const ids = SETORES.map((s) => s.id);
  assert.ok(Object.values(DICIONARIO).every((s) => ids.includes(s)));
  assert.ok(Object.keys(DICIONARIO).length >= 150);
});
