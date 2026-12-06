// Tela Conferir: cômodos da casa e ⭐ Os de sempre. Tocar no que acabou coloca na lista.
import { app, mudou, desenhar } from '../app.js';
import { $, esc, aviso } from './dom.js';
import { naLista, colocarNaLista, colocarTodos, adicionarAoComodo, removerDoComodo } from '../core/casa.js';

let aberto = null;     // id do cômodo aberto
let editando = false;  // mostrando os × para tirar itens do cômodo

function htmlCartoes(e) {
  return `<header class="topo"><p class="titulo">Conferir a casa</p><p class="topo-sub">Abra um cômodo e toque no que acabou.</p></header>
    <div class="conteudo"><div class="comodos">${e.comodos.map((c) => {
      const n = c.itens.filter((x) => naLista(e, x)).length;
      return `<button class="comodo${c.id === 'sempre' ? ' comodo-sempre' : ''}" data-abrir="${c.id}">
        <span class="comodo-icone" aria-hidden="true">${c.icone}</span>
        <span class="comodo-nome">${esc(c.nome)}</span>
        <span class="comodo-conta">${n ? `${n} de ${c.itens.length} na lista` : `${c.itens.length} itens`}</span>
      </button>`;
    }).join('')}</div></div>`;
}

function htmlComodo(e, c) {
  const itens = c.itens.map((nome) => {
    const ja = naLista(e, nome);
    if (editando) return `<li><span class="conf-nome">${esc(nome)}</span><button class="btn-icone tirar" data-tirar="${esc(nome)}" aria-label="Tirar ${esc(nome)} deste cômodo">✕</button></li>`;
    return `<li><button class="conf-item${ja ? ' ja' : ''}" data-colocar="${esc(nome)}" ${ja ? 'disabled' : ''}>
      <span class="conf-nome">${esc(nome)}</span><span class="conf-acao">${ja ? '✔ na lista' : '+ Anotar'}</span></button></li>`;
  }).join('');
  return `<header class="topo topo-comodo">
      <button class="voltar" data-voltar>‹ Cômodos</button>
      <p class="titulo">${c.icone} ${esc(c.nome)}</p>
    </header>
    <div class="conteudo">
      ${c.id === 'sempre' && !editando ? '<button class="btn btn-forte btn-largo" data-todos>Colocar todos na lista</button>' : ''}
      ${c.itens.length ? `<ul class="conf-lista">${itens}</ul>` : '<p class="vazio">Nenhum item neste cômodo.</p>'}
      <form class="anotar acrescentar" autocomplete="off">
        <input name="novo" type="text" placeholder="Acrescentar neste cômodo" aria-label="Acrescentar neste cômodo" enterkeyhint="done" autocapitalize="sentences">
        <button class="btn" type="submit">Pôr</button>
      </form>
      <button class="btn btn-largo editar-comodo" data-editar>${editando ? 'Pronto' : 'Tirar itens deste cômodo'}</button>
    </div>`;
}

export function desenharConferir(el) {
  const e = app.estado;
  const c = e.comodos.find((x) => x.id === aberto);
  if (!c) { aberto = null; editando = false; }
  el.innerHTML = c ? htmlComodo(e, c) : htmlCartoes(e);

  el.onsubmit = (ev) => {
    ev.preventDefault();
    const campo = $('input', ev.target);
    if (!adicionarAoComodo(e, aberto, campo.value)) { if (campo.value.trim()) aviso('Esse item já está no cômodo'); return; }
    mudou();
    $('.acrescentar input')?.focus();
  };
  el.oninput = el.onchange = el.onkeydown = null;
  el.onclick = (ev) => {
    const t = ev.target;
    const abrir = t.closest('[data-abrir]');
    if (abrir) { aberto = abrir.dataset.abrir; editando = false; desenhar(); window.scrollTo(0, 0); return; }
    if (t.closest('[data-voltar]')) { aberto = null; editando = false; desenhar(); return; }
    if (t.closest('[data-editar]')) { editando = !editando; desenhar(); return; }
    if (t.closest('[data-todos]')) {
      const n = colocarTodos(e, aberto);
      mudou();
      aviso(n ? `${n} ${n === 1 ? 'item colocado' : 'itens colocados'} na lista` : 'Todos já estão na lista');
      return;
    }
    const col = t.closest('[data-colocar]');
    if (col) { const r = colocarNaLista(e, col.dataset.colocar); if (r) { mudou(); aviso(`${r.item.nome} anotado`); } return; }
    const tirar = t.closest('[data-tirar]');
    if (tirar) { removerDoComodo(e, aberto, tirar.dataset.tirar); mudou(); }
  };
}
