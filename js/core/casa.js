// Conferir a casa: cômodos com itens comuns, e o ⭐ Os de sempre.
import { normalizar } from './texto.js';
import { adicionar } from './lista.js';

const INICIAIS = [
  { id: 'sempre', nome: 'Os de sempre', icone: '⭐', itens: ['Arroz', 'Feijão', 'Café', 'Açúcar', 'Óleo', 'Papel higiênico'] },
  { id: 'cozinha', nome: 'Cozinha', icone: '🍳', itens: ['Detergente', 'Esponja', 'Sal', 'Alho', 'Cebola', 'Tempero', 'Papel toalha', 'Saco de lixo'] },
  { id: 'despensa', nome: 'Despensa', icone: '🥫', itens: ['Macarrão', 'Farinha de mandioca', 'Molho de tomate', 'Sardinha', 'Biscoito', 'Leite em pó', 'Fubá', 'Achocolatado'] },
  { id: 'geladeira', nome: 'Geladeira', icone: '🧊', itens: ['Leite', 'Ovos', 'Manteiga', 'Queijo', 'Presunto', 'Iogurte', 'Frango', 'Carne moída'] },
  { id: 'banheiro', nome: 'Banheiro', icone: '🚿', itens: ['Sabonete', 'Shampoo', 'Condicionador', 'Creme dental', 'Escova de dente', 'Desodorante', 'Absorvente'] },
  { id: 'lavanderia', nome: 'Lavanderia', icone: '🧼', itens: ['Sabão em pó', 'Amaciante', 'Água sanitária', 'Desinfetante', 'Sabão em barra', 'Multiuso', 'Pregador'] },
];

export const comodosIniciais = () => INICIAIS.map((c) => ({ ...c, itens: [...c.itens] }));

const comodo = (e, id) => e.comodos.find((c) => c.id === id);

export const naLista = (e, nome) => e.itens.some((i) => normalizar(i.nome) === normalizar(nome));

export const colocarNaLista = (e, nome) => adicionar(e, nome);

export function colocarTodos(e, comodoId) {
  const c = comodo(e, comodoId); if (!c) return 0;
  let n = 0;
  for (const nome of c.itens) if (adicionar(e, nome)?.repetido === false) n++;
  return n;
}

export function adicionarAoComodo(e, comodoId, nome) {
  const c = comodo(e, comodoId);
  const limpo = String(nome ?? '').replace(/\s+/g, ' ').trim();
  if (!c || !limpo || c.itens.some((n) => normalizar(n) === normalizar(limpo))) return false;
  c.itens.push(limpo);
  return true;
}

export function removerDoComodo(e, comodoId, nome) {
  const c = comodo(e, comodoId); if (!c) return;
  c.itens = c.itens.filter((n) => normalizar(n) !== normalizar(nome));
}
