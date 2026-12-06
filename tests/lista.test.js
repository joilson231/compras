import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novoEstado, adicionar, remover, marcar, mudarQtd, definirPreco, editar, setorDoItem, ordenados, total, previsao, contagemSetores } from '../js/core/lista.js';

test('anotar ignora vazio e não duplica com acento/caixa diferente', () => {
  const e = novoEstado();
  assert.equal(adicionar(e, '   '), null);
  const a = adicionar(e, 'Café');
  const b = adicionar(e, ' cafe ');
  assert.equal(a.repetido, false);
  assert.equal(b.repetido, true); assert.equal(b.item.id, a.item.id); assert.equal(e.itens.length, 1);
  assert.equal(a.item.nome, 'Café');
});

test('anotar tira espaços das pontas do nome', () => {
  const e = novoEstado();
  assert.equal(adicionar(e, '  Leite  ').item.nome, 'Leite');
});

test('contador fica entre 1 e 99', () => {
  const e = novoEstado(); const { item } = adicionar(e, 'Leite');
  mudarQtd(e, item.id, -1); assert.equal(item.qtd, 1);
  mudarQtd(e, item.id, +2); assert.equal(item.qtd, 3);
  mudarQtd(e, item.id, +500); assert.equal(item.qtd, 99);
});

test('total soma só os marcados com preço, sem erro de centavos', () => {
  const e = novoEstado();
  const l = adicionar(e, 'Leite').item; mudarQtd(e, l.id, 1); definirPreco(e, l.id, 530); marcar(e, l.id, true);
  const a = adicionar(e, 'Arroz').item; definirPreco(e, a.id, 2790);
  const c = adicionar(e, 'Café').item; marcar(e, c.id, true);
  const x = adicionar(e, 'Bala').item; mudarQtd(e, x.id, 1); definirPreco(e, x.id, 10); marcar(e, x.id, true);
  assert.equal(total(e), 1080);
});

test('desmarcar tira do total mas guarda o preço', () => {
  const e = novoEstado();
  const l = adicionar(e, 'Leite').item; definirPreco(e, l.id, 530); marcar(e, l.id, true);
  marcar(e, l.id, false);
  assert.equal(total(e), 0); assert.equal(l.preco, 530);
});

test('previsão usa preço digitado, senão o último preço, e conta os sem preço', () => {
  const e = novoEstado();
  const l = adicionar(e, 'Leite').item; mudarQtd(e, l.id, 2); e.memoria.leite.ultimoPreco = 500;
  const a = adicionar(e, 'Arroz').item; definirPreco(e, a.id, 2790); marcar(e, a.id, true);
  adicionar(e, 'Polenguinho');
  assert.deepEqual(previsao(e), { valor: 4290, semPreco: 1 });
});

test('sem nenhum preço conhecido não há previsão', () => {
  const e = novoEstado(); adicionar(e, 'Café');
  assert.equal(previsao(e), null);
});

test('marcados descem; filtro por setor; contagem 2/4', () => {
  const e = novoEstado();
  const d = adicionar(e, 'Detergente').item; adicionar(e, 'Tomate'); adicionar(e, 'Sabão em pó');
  marcar(e, d.id, true);
  assert.deepEqual(ordenados(e).map((i) => i.nome), ['Tomate', 'Sabão em pó', 'Detergente']);
  assert.deepEqual(ordenados(e, 'limpeza').map((i) => i.nome), ['Sabão em pó', 'Detergente']);
  assert.deepEqual(contagemSetores(e), [{ setor: 'hortifruti', feitos: 0, total: 1 }, { setor: 'limpeza', feitos: 1, total: 2 }]);
});

test('mudar o setor de um item fica lembrado para o nome', () => {
  const e = novoEstado(); const p = adicionar(e, 'Polenguinho').item;
  editar(e, p.id, { setor: 'laticinios', obs: 'o de 8' });
  assert.equal(setorDoItem(e, p), 'laticinios'); assert.equal(p.obs, 'o de 8');
  remover(e, p.id); assert.equal(e.itens.length, 0);
  const p2 = adicionar(e, 'polenguinho').item;
  assert.equal(setorDoItem(e, p2), 'laticinios');
});

test('renomear um item cria a memória do nome novo', () => {
  const e = novoEstado(); const p = adicionar(e, 'Cafe').item;
  editar(e, p.id, { nome: 'Café Pilão' });
  assert.equal(p.nome, 'Café Pilão');
  assert.equal(e.memoria['cafe pilao'].nome, 'Café Pilão');
});
