// Ferramentas de tela: achar elementos, escapar texto, perguntar, painel de baixo e avisos.

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Janela de confirmação grande (no lugar do confirm() do navegador).
export function perguntar(texto, sim = 'Sim', nao = 'Cancelar') {
  return new Promise((ok) => {
    const fundo = document.createElement('div');
    fundo.className = 'fundo';
    fundo.innerHTML = `<div class="caixa" role="dialog" aria-modal="true">
      <p>${esc(texto)}</p>
      <div class="caixa-botoes"><button class="btn" data-r="0">${esc(nao)}</button><button class="btn btn-forte" data-r="1">${esc(sim)}</button></div>
    </div>`;
    const fim = (r) => { fundo.remove(); ok(r); };
    fundo.addEventListener('click', (ev) => {
      if (ev.target === fundo) return fim(false);
      const b = ev.target.closest('[data-r]'); if (b) fim(b.dataset.r === '1');
    });
    document.body.append(fundo);
    $('[data-r="1"]', fundo).focus();
  });
}

// Folha que sobe de baixo, com título e um botão de fechar.
export function painel(titulo, html) {
  const fundo = document.createElement('div');
  fundo.className = 'fundo fundo-painel';
  fundo.innerHTML = `<section class="painel" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
    <header class="painel-topo"><h2>${esc(titulo)}</h2><button class="btn-icone" data-fechar aria-label="Fechar">✕</button></header>
    <div class="painel-corpo">${html}</div>
  </section>`;
  const fechar = () => fundo.remove();
  fundo.addEventListener('click', (ev) => { if (ev.target === fundo || ev.target.closest('[data-fechar]')) fechar(); });
  document.body.append(fundo);
  return { el: $('.painel', fundo), fechar };
}

let tempo = null;
export function aviso(texto) {
  const el = $('#aviso');
  el.textContent = texto;
  el.classList.add('ver');
  clearTimeout(tempo);
  tempo = setTimeout(() => el.classList.remove('ver'), 2500);
}
