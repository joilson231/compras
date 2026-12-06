// Testa o app no Edge sem janela, com a tela de um Galaxy M23 (412×915): tira fotos e mostra erros.
// Uso: node scripts/qa.mjs <pasta-saida> [cenario...]   (QA_BASE muda o endereço; padrão http://localhost:8090/)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const BASE = process.env.QA_BASE || 'http://localhost:8090/';
const saida = process.argv[2];
const so = process.argv.slice(3);
mkdirSync(saida, { recursive: true });

const C = [
  { nome: '01-lista', url: '?demo' },
  { nome: '02-filtro', url: '?demo', js: "document.querySelector('.setor').click()" },
  { nome: '03-item', url: '?demo', js: "document.querySelector('.item-nome').click()" },
  { nome: '04-conferir', url: '?demo#conferir' },
  { nome: '05-comodo', url: '?demo#conferir', js: "document.querySelector('.comodo')?.click()" },
  { nome: '06-gastos', url: '?demo#gastos' },
  { nome: '06b-gastos-aberto', url: '?demo#gastos', js: "document.querySelector('.mes-topo').click()" },
  { nome: '05b-sempre', url: '?demo#conferir', js: "document.querySelector('.comodo').click();document.querySelector('[data-todos]').click()" },
  { nome: '07-vazio', url: '' },
  { nome: '08-fluxo', url: '', esperar: 800, fluxo: true },
  { nome: '09-sugestoes', url: '?demo', js: "const i=document.querySelector('.anotar input');i.value='ce';i.dispatchEvent(new Event('input',{bubbles:true}))" },
  { nome: '10-fim-lista', url: '?demo', js: 'window.scrollTo(0, 99999)' },
  { nome: '12-sem-internet', url: '', offline: true },
  { nome: '11-nome-longo', url: '?demo', js: "const i=document.querySelector('.anotar input');i.value='Sabão em pó líquido concentrado para roupas brancas e coloridas';document.querySelector('.anotar').requestSubmit();window.scrollTo(0, 99999)" },
].filter((c) => !so.length || so.some((s) => c.nome.includes(s)))
  .filter((c) => !c.offline || !BASE.includes('localhost')); // offline só existe no site publicado

const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

async function rodar(c, porta) {
  const W = 412, H = 915;
  const perfil = join(tmpdir(), 'compras-qa-' + porta);
  rmSync(perfil, { recursive: true, force: true });
  const edge = spawn(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  let alvo;
  for (let i = 0; i < 50 && !alvo; i++) {
    await dorme(200);
    try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find((t) => t.type === 'page'); } catch { /* ainda subindo */ }
  }
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const pend = new Map();
  const erros = [];
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') erros.push('EXCEÇÃO: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) erros.push('console.' + m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') erros.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
  });
  const cmd = (method, params = {}) => new Promise((r) => { const n = ++id; pend.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  await cmd('Runtime.enable'); await cmd('Log.enable'); await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2.625, mobile: true });
  await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cmd('Page.navigate', { url: BASE + c.url });
  await dorme(c.esperar || 700);
  for (let i = 0; i < 20; i++) {
    const pronto = await cmd('Runtime.evaluate', { expression: "document.querySelectorAll('#abas button').length", returnByValue: true });
    if (pronto.result.result.value > 0) break;
    await dorme(250);
  }
  const tit = await cmd('Runtime.evaluate', { expression: 'document.title + "|" + location.href', returnByValue: true });
  const abas = await cmd('Runtime.evaluate', { expression: "document.querySelectorAll('#abas button').length", returnByValue: true });
  if (!abas.result.result.value) erros.push('APP NÃO DESENHOU AS ABAS');
  if (!String(tit.result.result.value).startsWith('Compras|http')) erros.push('PÁGINA NÃO CARREGOU: ' + tit.result.result.value);
  if (c.offline) {
    // Espera o service worker guardar o app, corta a rede e recarrega: tem que abrir igual.
    await cmd('Runtime.evaluate', { expression: 'navigator.serviceWorker.ready.then(() => new Promise((r) => setTimeout(r, 500)))', awaitPromise: true });
    await cmd('Network.enable');
    await cmd('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await cmd('Page.reload', { ignoreCache: false });
    await dorme(1500);
    const off = await cmd('Runtime.evaluate', { expression: "document.querySelectorAll('#abas button').length + '|' + !!navigator.serviceWorker.controller", returnByValue: true });
    if (off.result.result.value !== '3|true') erros.push('SEM INTERNET NÃO ABRIU: ' + off.result.result.value);
    erros.splice(0, erros.length, ...erros.filter((x) => !/ERR_INTERNET_DISCONNECTED|net::/.test(x)));
  }
  if (c.js) { await cmd('Runtime.evaluate', { expression: c.js }); await dorme(300); }
  if (c.fluxo) {
    const r = await cmd('Runtime.evaluate', { expression: readFileSync(new URL('./fluxo-pagina.js', import.meta.url), 'utf8'), awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) erros.push(r.result.exceptionDetails.exception?.description || JSON.stringify(r.result.exceptionDetails));
    else console.log(r.result.result.value);
  }
  const larg = await cmd('Runtime.evaluate', { expression: 'Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll(".painel")].map(e=>e.scrollWidth))', returnByValue: true });
  const w = larg.result.result.value;
  if (w > W) erros.push(`ROLAGEM LATERAL: largura ${w}px`);
  const tam = await cmd('Runtime.evaluate', { returnByValue: true, expression: `(() => {
    const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0' && !el.closest('[hidden]'); };
    const ruins = [];
    for (const el of document.querySelectorAll('#tela *, #abas *, .fundo *')) {
      const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (temTexto && vis(el) && parseFloat(getComputedStyle(el).fontSize) < 17.9) ruins.push('letra ' + getComputedStyle(el).fontSize + ': ' + el.textContent.trim().slice(0, 25));
    }
    for (const el of document.querySelectorAll('#tela button, #tela input, #abas button, .fundo button, .fundo input')) {
      const r = el.getBoundingClientRect();
      if (vis(el) && Math.min(r.width, r.height) < 47.5) ruins.push('alvo ' + Math.round(r.width) + 'x' + Math.round(r.height) + ': ' + (el.textContent.trim() || el.placeholder || el.className).slice(0, 25));
    }
    return [...new Set(ruins)];
  })()` });
  for (const r of tam.result.result.value || []) erros.push('PEQUENO ' + r);
  const shot = await cmd('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(saida, c.nome + '.png'), Buffer.from(shot.result.data, 'base64'));
  ws.close();
  edge.kill();
  await dorme(300);
  return erros;
}

let porta = 9400;
let falhas = 0;
for (const c of C) {
  const e = await rodar(c, porta++);
  console.log(`${e.length ? '✖' : '✔'} ${c.nome}${e.length ? '\n   ' + e.join('\n   ') : ''}`);
  falhas += e.length;
}
process.exit(falhas ? 1 : 0);
