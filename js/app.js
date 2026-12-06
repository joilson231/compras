// Inicia o app: carrega o estado, desenha a aba atual e salva depois de cada mudança.
import { carregar, salvar } from './data/armazem.js';
import { estadoDemo } from './demo.js';
import { $, aviso } from './ui/dom.js';
import { desenharLista } from './ui/lista.js';
import { desenharConferir } from './ui/conferir.js';
import { desenharGastos } from './ui/gastos.js';

const demo = new URLSearchParams(location.search).has('demo');

const ABAS = [
  { id: 'lista', icone: '📝', nome: 'Lista', desenhar: desenharLista },
  { id: 'conferir', icone: '🏠', nome: 'Conferir', desenhar: desenharConferir },
  { id: 'gastos', icone: '📊', nome: 'Gastos', desenhar: desenharGastos },
];

const abaDoHash = () => (ABAS.some((a) => a.id === location.hash.slice(1)) ? location.hash.slice(1) : 'lista');

export const app = { estado: demo ? estadoDemo() : carregar(), aba: abaDoHash(), filtro: null, demo };

export function desenhar() {
  const aba = ABAS.find((a) => a.id === app.aba);
  const tela = $('#tela');
  tela.dataset.aba = aba.id;
  aba.desenhar(tela);
  for (const b of document.querySelectorAll('#abas button')) b.setAttribute('aria-current', b.dataset.aba === app.aba ? 'page' : 'false');
}

// Salva sem redesenhar (para não tirar o teclado de um campo).
export function guardar() {
  if (!app.demo && !salvar(app.estado)) aviso('Não consegui guardar no celular');
}

// Chamar depois de qualquer mudança no estado.
export function mudou() {
  guardar();
  desenhar();
}

export function irPara(aba) {
  if (aba === app.aba) return;
  app.aba = aba;
  history.replaceState(null, '', aba === 'lista' ? location.pathname + location.search : '#' + aba);
  desenhar();
  window.scrollTo(0, 0);
}

$('#abas').innerHTML = ABAS.map((a) => `<button data-aba="${a.id}"><span class="aba-icone" aria-hidden="true">${a.icone}</span><span>${a.nome}</span></button>`).join('');
$('#abas').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) irPara(b.dataset.aba); });
window.addEventListener('hashchange', () => { app.aba = abaDoHash(); desenhar(); });

desenhar();

// Se ela guardar o celular com o teclado aberto, o preço digitado é salvo antes do Android fechar o app.
const soltarCampo = () => document.activeElement?.blur?.();
window.addEventListener('pagehide', soltarCampo);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') soltarCampo(); });

if ('serviceWorker' in navigator && !demo && location.hostname !== 'localhost') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* sem modo offline */ });
}
