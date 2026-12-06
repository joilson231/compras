// Tela Lista: anotar, sugestões, setores, marcar, contador, preço, total, previsão e terminar compra.
import { app, mudou, guardar, desenhar } from '../app.js';
import { $, $$, esc, perguntar, painel, aviso } from './dom.js';
import { brl, parsePreco, normalizar } from '../core/texto.js';
import { SETORES } from '../core/setores.js';
import {
  adicionar, remover, marcar, mudarQtd, definirPreco, editar, setorDoItem, ordenados,
  total, previsao, contagemSetores, resumoTerminar, terminarCompra, sugestoes, esquecer,
} from '../core/lista.js';

const setor = (id) => SETORES.find((s) => s.id === id);
const precoTxt = (c) => (c == null ? '' : (c / 100).toFixed(2).replace('.', ','));
const achar = (id) => app.estado.itens.find((i) => i.id === id);

// Item que acabou de ser marcado por digitar o preço: o toque na caixa logo em seguida não pode desmarcá-lo.
let autoMarcado = null;

function htmlTopo(e) {
  const p = previsao(e);
  return `<p class="titulo">Compras do mês</p>
    <div class="topo-total"><span>Total</span><strong>${brl(total(e))}</strong></div>
    ${p ? `<p class="topo-previsao">Previsão ~${brl(p.valor)}${p.semPreco ? ` · ${p.semPreco} sem preço` : ''}</p>` : ''}`;
}

function htmlSetores(e) {
  const c = contagemSetores(e);
  if (!c.length) return '';
  const filtro = app.filtro ? setor(app.filtro) : null;
  return `<div class="setores">${c.map((x) => {
    const s = setor(x.setor); const ok = x.feitos === x.total;
    return `<button class="setor${ok ? ' completo' : ''}${app.filtro === x.setor ? ' ativo' : ''}" data-setor="${x.setor}" aria-label="${esc(s.nome)}: ${x.feitos} de ${x.total}">
      <span class="setor-icone" aria-hidden="true">${s.icone}</span><span class="setor-conta">${ok ? '✔ ' : ''}${x.feitos}/${x.total}</span></button>`;
  }).join('')}</div>
  ${filtro ? `<p class="filtro-aviso">Mostrando só ${filtro.icone} ${esc(filtro.nome)} · <button class="link" data-setor="${filtro.id}">ver tudo</button></p>` : ''}`;
}

function htmlItem(e, i) {
  const s = setor(setorDoItem(e, i));
  const ultimo = e.memoria[normalizar(i.nome)]?.ultimoPreco;
  const sub = i.preco != null && i.qtd > 1 ? `<span class="subtotal">= ${brl(i.qtd * i.preco)}</span>` : '';
  return `<li class="item${i.marcado ? ' marcado' : ''}" data-id="${i.id}">
    <div class="item-linha">
      <button class="marcar" data-acao="marcar" role="checkbox" aria-checked="${i.marcado}" aria-label="Peguei ${esc(i.nome)}">${i.marcado ? '✔' : ''}</button>
      <button class="item-nome" data-acao="editar">
        <span class="item-setor" aria-hidden="true">${s.icone}</span>
        <span><span class="nome">${esc(i.nome)}</span>${i.obs ? `<span class="obs">${esc(i.obs)}</span>` : ''}</span>
      </button>
      <button class="btn-icone lixo" data-acao="excluir" aria-label="Excluir ${esc(i.nome)}">🗑</button>
    </div>
    <div class="item-linha item-compra">
      <div class="contador">
        <button data-acao="menos" aria-label="Menos um">−</button><span aria-label="Quantidade">${i.qtd}</span><button data-acao="mais" aria-label="Mais um">+</button>
      </div>
      <label class="preco"><span>R$</span><input data-acao="preco" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off"
        value="${precoTxt(i.preco)}" placeholder="${ultimo != null ? 'última: ' + precoTxt(ultimo) : 'preço'}" aria-label="Preço de uma unidade de ${esc(i.nome)}"></label>
      ${sub}
      ${!i.marcado && i.preco == null && ultimo != null ? `<button class="btn usar" data-acao="usar" aria-label="Usar o último preço, ${precoTxt(ultimo)}">usar ${precoTxt(ultimo)}</button>` : ''}
    </div>
  </li>`;
}

function htmlLista(e) {
  if (!e.itens.length) return '<p class="vazio">Nada anotado ainda. Quando lembrar de algo que acabou, escreva aqui em cima.</p>';
  const itens = ordenados(e, app.filtro);
  const r = resumoTerminar(e);
  return `<ul class="itens">${itens.map((i) => htmlItem(e, i)).join('')}</ul>
    ${r.itens ? '<button class="btn btn-forte btn-largo terminar" data-acao="terminar">Terminar compra</button>' : ''}`;
}

export function desenharLista(el) {
  const e = app.estado;
  if (app.filtro && !e.itens.some((i) => setorDoItem(e, i) === app.filtro)) app.filtro = null;
  el.innerHTML = `<header class="topo">${htmlTopo(e)}</header>
    <div class="conteudo">
      <form class="anotar" autocomplete="off">
        <input name="novo" type="text" placeholder="O que está faltando?" enterkeyhint="done" aria-label="O que está faltando?" autocapitalize="sentences">
        <button class="btn btn-forte" type="submit">Adicionar</button>
      </form>
      <ul class="sugestoes" hidden></ul>
      ${htmlSetores(e)}
      ${htmlLista(e)}
    </div>`;

  el.onsubmit = (ev) => { ev.preventDefault(); anotar($('.anotar input', el).value); };
  el.oninput = (ev) => { if (ev.target.name === 'novo') mostrarSugestoes(el, ev.target.value); };
  el.onkeydown = (ev) => { if (ev.key === 'Enter' && ev.target.dataset.acao === 'preco') ev.target.blur(); };
  el.onchange = (ev) => { if (ev.target.dataset.acao === 'preco') mudarPreco(el, ev.target); };
  el.onclick = (ev) => clique(el, ev);
}

function mostrarSugestoes(el, texto) {
  const ul = $('.sugestoes', el);
  const s = sugestoes(app.estado, texto);
  ul.hidden = !s.length;
  ul.innerHTML = s.map((n) => `<li><button class="sugestao" data-sugestao="${esc(n)}">${esc(n)}</button><button class="btn-icone esquecer" data-esquecer="${esc(n)}" aria-label="Não sugerir mais ${esc(n)}">×</button></li>`).join('');
}

function anotar(texto) {
  const r = adicionar(app.estado, texto);
  if (!r) return;
  app.filtro = null;
  mudou();
  const campo = $('.anotar input');
  if (r.repetido) {
    campo.value = texto;
    aviso(`${r.item.nome} já está na lista`);
    const li = $(`.item[data-id="${r.item.id}"]`);
    li?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    li?.classList.add('destaque');
    setTimeout(() => li?.classList.remove('destaque'), 1500);
    campo.value = '';
  }
  campo.focus();
}

function mudarPreco(el, input) {
  const id = input.closest('.item').dataset.id;
  const item = achar(id); if (!item) return;
  const txt = input.value.trim();
  const c = txt ? parsePreco(txt) : null;
  if (txt && c == null) { input.value = precoTxt(item.preco); aviso('Preço não entendido. Exemplo: 5,30'); return; }
  definirPreco(app.estado, id, c);
  if (c != null && !item.marcado) { marcar(app.estado, id, true); autoMarcado = { id, t: Date.now() }; }
  $('.usar', input.closest('.item'))?.remove();
  guardar();
  // Atualiza só o que mudou, para não fechar o teclado se ela já tocou em outro campo.
  input.value = precoTxt(c);
  const li = input.closest('.item');
  li.classList.toggle('marcado', item.marcado);
  const m = $('.marcar', li); m.textContent = item.marcado ? '✔' : ''; m.setAttribute('aria-checked', item.marcado);
  $('.subtotal', li)?.remove();
  if (c != null && item.qtd > 1) $('.item-compra', li).insertAdjacentHTML('beforeend', `<span class="subtotal">= ${brl(item.qtd * c)}</span>`);
  $('.topo', el).innerHTML = htmlTopo(app.estado);
  const set = $('.setores', el);
  if (set) set.outerHTML = htmlSetores(app.estado).replace(/<p class="filtro-aviso">[\s\S]*<\/p>/, '');
  if (!$('.terminar', el)) $('.itens', el).insertAdjacentHTML('afterend', '<button class="btn btn-forte btn-largo terminar" data-acao="terminar">Terminar compra</button>');
}

async function clique(el, ev) {
  const sug = ev.target.closest('[data-sugestao]');
  if (sug) return anotar(sug.dataset.sugestao);
  const esq = ev.target.closest('[data-esquecer]');
  if (esq) { esquecer(app.estado, esq.dataset.esquecer); guardar(); mostrarSugestoes(el, $('.anotar input', el).value); $('.anotar input', el).focus(); return; }
  const set = ev.target.closest('[data-setor]');
  if (set) { app.filtro = app.filtro === set.dataset.setor ? null : set.dataset.setor; desenhar(); return; }

  const b = ev.target.closest('[data-acao]');
  if (!b || b.dataset.acao === 'preco') return;
  if (b.dataset.acao === 'terminar') return terminar();
  const id = b.closest('.item')?.dataset.id;
  const item = achar(id); if (!item) return;
  switch (b.dataset.acao) {
    case 'marcar':
      if (autoMarcado?.id === id && Date.now() - autoMarcado.t < 800) { autoMarcado = null; return mudou(); }
      autoMarcado = null;
      marcar(app.estado, id, !item.marcado); return mudou();
    case 'usar': {
      const ultimo = app.estado.memoria[normalizar(item.nome)]?.ultimoPreco;
      if (ultimo == null) return;
      definirPreco(app.estado, id, ultimo); marcar(app.estado, id, true); return mudou();
    }
    case 'menos': mudarQtd(app.estado, id, -1); return mudou();
    case 'mais': mudarQtd(app.estado, id, +1); return mudou();
    case 'excluir':
      if (await perguntar(`Excluir ${item.nome}?`, 'Excluir')) { remover(app.estado, id); mudou(); }
      return;
    case 'editar': return editarItem(item);
  }
}

async function terminar() {
  const r = resumoTerminar(app.estado);
  if (!r.itens) return;
  const n = r.itens === 1 ? 'o item comprado' : `os ${r.itens} itens comprados`;
  if (!(await perguntar(`Tirar ${n} da lista? Total ${brl(r.total)}`, 'Terminar'))) return;
  terminarCompra(app.estado);
  mudou();
  window.scrollTo(0, 0);
  aviso('Compra guardada nos Gastos');
}

function editarItem(item) {
  const atual = setorDoItem(app.estado, item);
  const p = painel('Editar item', `<form class="editar">
      <label class="campo"><span>Nome</span><input name="nome" type="text" value="${esc(item.nome)}" autocomplete="off"></label>
      <label class="campo"><span>Observação</span><input name="obs" type="text" value="${esc(item.obs)}" placeholder="Ex.: o desnatado, Tio João 5kg" autocomplete="off"></label>
      <p class="campo-rotulo">Setor</p>
      <div class="escolher-setor">${SETORES.map((s) => `<button type="button" data-escolher="${s.id}" aria-pressed="${s.id === atual}"><span aria-hidden="true">${s.icone}</span>${esc(s.nome)}</button>`).join('')}</div>
      <button class="btn btn-forte btn-largo" type="submit">Salvar</button>
    </form>`);
  let escolhido = atual;
  p.el.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-escolher]'); if (!b) return;
    escolhido = b.dataset.escolher;
    for (const x of $$('[data-escolher]', p.el)) x.setAttribute('aria-pressed', x === b);
  });
  $('form', p.el).addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target;
    editar(app.estado, item.id, { nome: f.nome.value, obs: f.obs.value, setor: escolhido !== atual ? escolhido : undefined });
    p.fechar();
    mudou();
  });
}
