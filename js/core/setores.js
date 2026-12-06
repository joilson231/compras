// Setores do mercado e o dicionário que adivinha o setor de cada item.
import { normalizar } from './texto.js';

export const SETORES = [
  { id: 'mercearia', icone: '🧺', nome: 'Mercearia' },
  { id: 'hortifruti', icone: '🥬', nome: 'Hortifrúti' },
  { id: 'carnes', icone: '🥩', nome: 'Carnes e frios' },
  { id: 'laticinios', icone: '🥛', nome: 'Laticínios e padaria' },
  { id: 'limpeza', icone: '🧽', nome: 'Limpeza' },
  { id: 'higiene', icone: '🧴', nome: 'Higiene' },
  { id: 'bebidas', icone: '🥤', nome: 'Bebidas' },
  { id: 'outros', icone: '📦', nome: 'Outros' },
];

const LISTAS = {
  mercearia: `arroz, feijao, cafe, acucar, adocante, sal, oleo, azeite, vinagre, farinha, farinha de trigo, farinha de mandioca,
    farofa, fuba, flocao, cuscuz, macarrao, massa, espaguete, lasanha, miojo, aveia, granola, cereal, sucrilhos, achocolatado,
    nescau, toddy, biscoito, bolacha, torrada, chocolate, bombom, bala, chiclete, gelatina, pudim, fermento, amido de milho,
    maizena, milho, milho verde, ervilha, seleta, sardinha, atum, molho, molho de tomate, extrato de tomate, catchup, ketchup,
    maionese, mostarda, tempero, sazon, caldo, caldo de galinha, colorau, cominho, oregano, pimenta do reino, canela,
    leite de coco, coco ralado, goiabada, doce de leite, mel, geleia, amendoim, pipoca, batata palha, salgadinho, cha, capuccino,
    tapioca, goma, polvilho, lentilha, grao de bico, soja, castanha, uva passa, azeitona, palmito, ketchup, creme de cebola,
    racao, pao de forma`,
  hortifruti: `tomate, cebola, alho, batata, batata doce, cenoura, beterraba, abobora, abobrinha, chuchu, pepino, pimentao, alface,
    couve, repolho, brocolis, couve flor, espinafre, rucula, cheiro verde, coentro, cebolinha, salsa, hortela, quiabo, maxixe,
    berinjela, inhame, mandioca, macaxeira, aipim, banana, maca, laranja, limao, limoes, mamao, melancia, melao, abacaxi, manga,
    uva, morango, pera, goiaba, maracuja, acerola, caju, abacate, kiwi, tangerina, mexerica, coco, ovo, ovos, gengibre, milho cozido`,
  carnes: `carne, carne moida, frango, peito de frango, coxa, sobrecoxa, asa, file, picanha, alcatra, patinho, acem, musculo,
    costela, figado, bife, linguica, calabresa, salsicha, bacon, presunto, mortadela, salame, peixe, tilapia, camarao, porco,
    carne de porco, lombo, bisteca, charque, carne de sol, carne seca, hamburguer, nuggets, peru, apresuntado, fiambre`,
  laticinios: `leite, leite em po, leite condensado, creme de leite, iogurte, queijo, mussarela, muçarela, requeijao, manteiga,
    margarina, nata, coalhada, pao, pao frances, pao de queijo, bolo, rosca, broa, biscoito de polvilho, danone, petit suisse`,
  limpeza: `detergente, sabao, sabao em po, sabao liquido, sabao em barra, amaciante, agua sanitaria, candida, desinfetante,
    alcool, multiuso, veja, limpador, lustra moveis, cera, esponja, palha de aco, bombril, saco de lixo, saco plastico,
    papel toalha, guardanapo, papel aluminio, papel filme, filme plastico, pano de chao, pano de prato, flanela, vassoura,
    rodo, balde, luva, inseticida, repelente, tira manchas, vanish, limpa vidro, pregador, prendedor, fosforo, isqueiro,
    copo descartavel, prato descartavel, guardanapo de papel, odorizador, bom ar`,
  higiene: `papel higienico, sabonete, shampoo, xampu, condicionador, creme dental, pasta de dente, escova de dente, fio dental,
    enxaguante, desodorante, absorvente, fralda, lenco umedecido, cotonete, algodao, aparelho de barbear, gilete, barbeador,
    creme, hidratante, protetor solar, talco, esmalte, acetona, curativo, band aid, escova de cabelo, pente`,
  bebidas: `agua, agua mineral, refrigerante, coca, coca cola, guarana, suco, refresco, tang, cerveja, vinho, cachaca,
    energetico, agua de coco, isotonico, gatorade, achocolatado de caixinha, cha gelado`,
};

export const DICIONARIO = {};
for (const [setor, txt] of Object.entries(LISTAS)) {
  for (const p of txt.split(',')) {
    const k = normalizar(p);
    if (k && !(k in DICIONARIO)) DICIONARIO[k] = setor;
  }
}

const achar = (k) => DICIONARIO[k] ?? (k.endsWith('s') ? DICIONARIO[k.slice(0, -1)] : undefined);

// Escolha dela > dicionário (sequência de palavras mais longa, da esquerda p/ direita) > 'outros'.
export function setorDe(nome, memoria = {}) {
  const k = normalizar(nome);
  if (memoria[k]?.setor) return memoria[k].setor;
  const palavras = k.split(' ').filter(Boolean);
  for (let tam = palavras.length; tam >= 1; tam--) {
    for (let i = 0; i + tam <= palavras.length; i++) {
      const s = achar(palavras.slice(i, i + tam).join(' '));
      if (s) return s;
    }
  }
  return 'outros';
}
