// A lista de compras: anotar, marcar, contador, preço, total, previsão e setores.
// As funções alteram o estado recebido. Dinheiro em centavos.
import { normalizar, uid } from './texto.js';
import { SETORES, setorDe } from './setores.js';
import { comodosIniciais } from './casa.js';

export function novoEstado() {
  return { versao: 1, seq: 0, itens: [], memoria: {}, comodos: comodosIniciais(), compras: [] };
}

const achar = (e, id) => e.itens.find((i) => i.id === id);
const chaveDe = (nome) => normalizar(nome);

function lembrar(e, nome) {
  const k = chaveDe(nome);
  const m = e.memoria[k] || {};
  delete m.oculto;
  e.memoria[k] = { ...m, nome };
}

export function adicionar(e, nome) {
  const limpo = String(nome ?? '').replace(/\s+/g, ' ').trim();
  if (!limpo) return null;
  const k = chaveDe(limpo);
  const existente = e.itens.find((i) => chaveDe(i.nome) === k);
  if (existente) return { item: existente, repetido: true };
  const item = { id: uid(), nome: limpo, obs: '', qtd: 1, preco: null, marcado: false, ordem: ++e.seq };
  e.itens.push(item);
  lembrar(e, limpo);
  return { item, repetido: false };
}

export function remover(e, id) {
  e.itens = e.itens.filter((i) => i.id !== id);
}

export function marcar(e, id, sim) {
  const i = achar(e, id); if (i) i.marcado = !!sim;
}

export function mudarQtd(e, id, delta) {
  const i = achar(e, id); if (i) i.qtd = Math.min(99, Math.max(1, i.qtd + delta));
}

export function definirPreco(e, id, centavos) {
  const i = achar(e, id); if (i) i.preco = centavos == null ? null : centavos;
}

export function editar(e, id, { nome, obs, setor } = {}) {
  const i = achar(e, id); if (!i) return;
  const novo = nome == null ? '' : String(nome).replace(/\s+/g, ' ').trim();
  if (novo && novo !== i.nome) { i.nome = novo; lembrar(e, novo); }
  if (obs != null) i.obs = String(obs).trim();
  if (setor) {
    const k = chaveDe(i.nome);
    e.memoria[k] = { ...(e.memoria[k] || { nome: i.nome }), setor };
  }
}

export const setorDoItem = (e, item) => setorDe(item.nome, e.memoria);

export function ordenados(e, filtro = null) {
  const lista = filtro ? e.itens.filter((i) => setorDoItem(e, i) === filtro) : e.itens;
  const porOrdem = (a, b) => a.ordem - b.ordem;
  return [...lista.filter((i) => !i.marcado).sort(porOrdem), ...lista.filter((i) => i.marcado).sort(porOrdem)];
}

export const total = (e) => e.itens.reduce((s, i) => s + (i.marcado && i.preco != null ? i.qtd * i.preco : 0), 0);

export function previsao(e) {
  let valor = 0, semPreco = 0, algum = false;
  for (const i of e.itens) {
    const p = i.preco ?? e.memoria[chaveDe(i.nome)]?.ultimoPreco;
    if (p == null) { semPreco++; continue; }
    valor += i.qtd * p; algum = true;
  }
  return algum ? { valor, semPreco } : null;
}

export function contagemSetores(e) {
  const c = {};
  for (const i of e.itens) {
    const s = setorDoItem(e, i);
    c[s] ??= { setor: s, feitos: 0, total: 0 };
    c[s].total++; if (i.marcado) c[s].feitos++;
  }
  return SETORES.filter((s) => c[s.id]).map((s) => c[s.id]);
}

// --- Terminar compra ---

const marcados = (e) => e.itens.filter((i) => i.marcado);

export function resumoTerminar(e) {
  const m = marcados(e);
  return { itens: m.length, total: total(e) };
}

export function terminarCompra(e, agora = new Date()) {
  const r = resumoTerminar(e);
  if (!r.itens) return { itens: 0, total: 0 };
  for (const i of marcados(e)) {
    if (i.preco == null) continue;
    const k = chaveDe(i.nome);
    e.memoria[k] = { ...(e.memoria[k] || { nome: i.nome }), ultimoPreco: i.preco };
  }
  e.itens = e.itens.filter((i) => !i.marcado);
  e.compras.push({ data: agora.toISOString(), total: r.total, itens: r.itens });
  return r;
}

// --- Sugestões ---

export function sugestoes(e, texto, max = 5) {
  const t = normalizar(texto);
  if (!t) return [];
  const naLista = new Set(e.itens.map((i) => chaveDe(i.nome)));
  const comeca = [], contem = [];
  for (const [k, m] of Object.entries(e.memoria)) {
    if (m.oculto || naLista.has(k)) continue;
    if (k.startsWith(t)) comeca.push(m.nome); else if (k.includes(t)) contem.push(m.nome);
  }
  const alfa = (a, b) => normalizar(a).localeCompare(normalizar(b), 'pt-BR');
  return [...comeca.sort(alfa), ...contem.sort(alfa)].slice(0, max);
}

export function esquecer(e, nome) {
  const m = e.memoria[chaveDe(nome)];
  if (m) m.oculto = true;
}
