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

  campo.value = ''; campo.dispatchEvent(new Event('input', { bubbles: true }));
  const digitar = (input, texto) => { input.focus(); input.select(); document.execCommand('insertText', false, texto); };

  // Digitar o preço e logo tocar na caixa: o item tem que ficar marcado (o toque não pode desmarcar).
  const pf = item('Feijão').querySelector('[data-acao="preco"]');
  digitar(pf, '7,90'); pf.blur(); item('Feijão').querySelector('.marcar').click(); await dorme(80);
  certo(item('Feijão').classList.contains('marcado'), 'preço + toque na caixa desmarcou o feijão');
  certo(txt($('.topo-total strong')) === 'R$ 7,90', 'total depois do feijão: ' + txt($('.topo-total strong')));
  item('Feijão').querySelector('.marcar').click(); await dorme(900);
  item('Feijão').querySelector('.marcar').click(); await dorme(80);
  certo(item('Feijão').classList.contains('marcado'), 'desmarcar/marcar depois não funciona');

  // Preço digitado e celular guardado sem fechar o teclado: tem que ficar salvo.
  digitar(item('Arroz').querySelector('[data-acao="preco"]'), '27,90');
  window.dispatchEvent(new Event('pagehide')); await dorme(50);
  const arroz = JSON.parse(localStorage.getItem('compras-mae')).itens.find((i) => i.nome === 'Arroz');
  certo(arroz.preco === 2790, 'preço digitado se perdeu ao sair do app');

  // Confirmar o último preço com um toque.
  await anotar('Café');
  const usar = item('Café').querySelector('[data-acao="usar"]');
  certo(usar && txt(usar).includes('18,90'), 'sem botão para usar o último preço');
  usar.click(); await dorme(80);
  certo(item('Café').classList.contains('marcado') && item('Café').querySelector('[data-acao="preco"]').value === '18,90', 'usar último preço não marcou');
  certo(txt($('.topo-total strong')) === 'R$ 54,70', 'total final: ' + txt($('.topo-total strong')));

  const salvo = JSON.parse(localStorage.getItem('compras-mae'));
  certo(salvo.compras.length === 1 && salvo.memoria.cafe.ultimoPreco === 1890, 'não salvou no celular');
  return 'fluxo ok';
})()
