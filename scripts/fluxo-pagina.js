// Roda dentro da página (sem ?demo): simula o mês todo e lança erro se algo não bater.
(async () => {
  const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s) => document.querySelector(s);
  const txt = (el) => (el?.innerText || '').replace(/\s+/g, ' ').trim();
  const certo = (cond, msg) => { if (!cond) throw new Error('FLUXO: ' + msg); };
  const anotar = async (nome) => { $('.anotar input').value = nome; $('.anotar').requestSubmit(); await dorme(80); };
  const aba = async (id) => { $(`#abas [data-aba="${id}"]`).click(); await dorme(80); };
  const item = (nome) => [...document.querySelectorAll('.item')].find((li) => txt(li.querySelector('.nome')) === nome);

  certo($('.vazio'), 'lista vazia não mostra a dica');
  await anotar('Café');
  await anotar('cafe');
  certo(document.querySelectorAll('.item').length === 1, 'café duplicou');
  certo(txt($('#aviso')).includes('já está na lista'), 'sem aviso de repetido');
  await anotar('Detergente');
  certo(document.querySelectorAll('.item').length === 2, 'detergente não entrou');

  await aba('conferir');
  $('.comodo').click(); await dorme(80);
  $('[data-todos]').click(); await dorme(80);
  certo(txt($('#aviso')).startsWith('5 itens colocados'), 'colocar todos: ' + txt($('#aviso')));
  $('[data-voltar]').click(); await dorme(50);
  await aba('lista');
  certo(document.querySelectorAll('.item').length === 7, 'esperava 7 itens, há ' + document.querySelectorAll('.item').length);

  item('Café').querySelector('[data-acao="mais"]').click(); await dorme(50);
  const preco = item('Café').querySelector('[data-acao="preco"]');
  preco.value = '18,90'; preco.dispatchEvent(new Event('change', { bubbles: true })); await dorme(50);
  certo(txt($('.topo-total strong')) === 'R$ 37,80', 'total: ' + txt($('.topo-total strong')));
  certo(item('Café').classList.contains('marcado'), 'preço não marcou o café');

  const ruim = item('Feijão').querySelector('[data-acao="preco"]');
  ruim.value = 'abc'; ruim.dispatchEvent(new Event('change', { bubbles: true })); await dorme(50);
  certo(ruim.value === '' && txt($('.topo-total strong')) === 'R$ 37,80', 'preço inválido mexeu no total');

  item('Detergente').querySelector('[data-acao="excluir"]').click(); await dorme(50);
  $('.caixa [data-r="1"]').click(); await dorme(80);
  certo(!item('Detergente'), 'detergente não foi excluído');

  $('[data-acao="terminar"]').click(); await dorme(50);
  certo(txt($('.caixa p')).includes('Total R$ 37,80'), 'pergunta de terminar: ' + txt($('.caixa p')));
  $('.caixa [data-r="1"]').click(); await dorme(80);
  certo(!item('Café') && document.querySelectorAll('.item').length === 5, 'terminar não tirou só o café');

  await aba('gastos');
  certo(txt($('.mes-topo')).includes('R$ 37,80'), 'gastos: ' + txt($('.mes-topo')));

  await aba('lista');
  const campo = $('.anotar input'); campo.value = 'caf'; campo.dispatchEvent(new Event('input', { bubbles: true })); await dorme(50);
  certo([...document.querySelectorAll('.sugestao')].some((b) => txt(b) === 'Café'), 'sugestão de café não apareceu');
  certo(item('Feijão')?.querySelector('[data-acao="preco"]').placeholder === 'preço', 'placeholder errado');

  const salvo = JSON.parse(localStorage.getItem('compras-mae'));
  certo(salvo.compras.length === 1 && salvo.memoria.cafe.ultimoPreco === 1890, 'não salvou no celular');
  return 'fluxo ok';
})()
