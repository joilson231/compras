// Dados de exemplo para testar (abrir com ?demo). Nada disso é salvo.
import { novoEstado, adicionar, marcar, mudarQtd, definirPreco, editar } from './core/lista.js';

export function estadoDemo() {
  const e = novoEstado();
  const lembrar = { 'Café': 1890, 'Leite': 529, 'Detergente': 299, 'Tomate': 790, 'Sabonete': 249, 'Frango': 1990 };
  const nomes = ['Café', 'Tomate', 'Detergente', 'Sabão em pó', 'Leite', 'Frango', 'Sabonete', 'Papel higiênico', 'Banana', 'Arroz', 'Polenguinho', 'Água sanitária'];
  const it = {};
  for (const n of nomes) it[n] = adicionar(e, n).item;
  for (const [n, p] of Object.entries(lembrar)) e.memoria[n.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()].ultimoPreco = p;
  editar(e, it['Leite'].id, { obs: 'o desnatado' });
  const pegar = (n, qtd, preco) => { mudarQtd(e, it[n].id, qtd - 1); definirPreco(e, it[n].id, preco); marcar(e, it[n].id, true); };
  pegar('Arroz', 1, 2790);
  pegar('Leite', 3, 530);
  pegar('Sabão em pó', 1, 1450);
  pegar('Frango', 1, 1990);
  for (const n of ['Cebola', 'Feijão', 'Biscoito', 'Iogurte']) { const { item } = adicionar(e, n); e.itens = e.itens.filter((i) => i.id !== item.id); }
  e.compras = [
    { data: new Date(2026, 10, 4, 10, 20).toISOString(), total: 41230, itens: 31 },
    { data: new Date(2026, 10, 19, 17, 5).toISOString(), total: 8740, itens: 6 },
    { data: new Date(2026, 9, 7, 9, 40).toISOString(), total: 39880, itens: 28 },
  ];
  return e;
}
