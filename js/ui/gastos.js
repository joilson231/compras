// Tela Gastos: total de cada mês; tocar no mês mostra cada compra.
import { app, desenhar } from '../app.js';
import { esc } from './dom.js';
import { brl } from '../core/texto.js';
import { porMes } from '../core/gastos.js';

let abertos = new Set();

const diaMes = (iso) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

export function desenharGastos(el) {
  const meses = porMes(app.estado.compras);
  const corpo = !meses.length
    ? '<p class="vazio">Quando terminar uma compra, o total aparece aqui.</p>'
    : `<ul class="meses">${meses.map((m) => {
        const aberto = abertos.has(m.mes);
        const n = m.compras.length;
        return `<li class="mes">
          <button class="mes-topo" data-mes="${m.mes}" aria-expanded="${aberto}">
            <span><span class="mes-nome">${esc(m.rotulo)}</span><span class="mes-conta">${n} ${n === 1 ? 'compra' : 'compras'}</span></span>
            <strong>${brl(m.total)}</strong><span class="seta" aria-hidden="true">${aberto ? '▴' : '▾'}</span>
          </button>
          ${aberto ? `<ul class="compras">${m.compras.map((c) => `<li><span>${diaMes(c.data)} · ${c.itens} ${c.itens === 1 ? 'item' : 'itens'}</span><strong>${brl(c.total)}</strong></li>`).join('')}</ul>` : ''}
        </li>`;
      }).join('')}</ul>`;
  el.innerHTML = `<header class="topo"><p class="titulo">Gastos</p><p class="topo-sub">Quanto ficou cada mês.</p></header><div class="conteudo">${corpo}</div>`;
  el.onsubmit = el.oninput = el.onchange = el.onkeydown = null;
  el.onclick = (ev) => {
    const b = ev.target.closest('[data-mes]'); if (!b) return;
    if (abertos.has(b.dataset.mes)) abertos.delete(b.dataset.mes); else abertos.add(b.dataset.mes);
    desenhar();
  };
}
