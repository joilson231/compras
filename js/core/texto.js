// Texto e dinheiro, sem depender do navegador. Dinheiro sempre em centavos inteiros.

const fmtBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// "  Sabão   em PÓ " → "sabao em po"
export const normalizar = (s) => String(s ?? '')
  .normalize('NFD').replace(/\p{Diacritic}/gu, '')
  .toLowerCase().replace(/\s+/g, ' ').trim();

// "5,30" | "5.30" | "R$ 5,30" | "1.234,56" → centavos; o que não for preço → null
export function parsePreco(txt) {
  let s = String(txt ?? '').replace(/R\$/gi, '').replace(/\s/g, '');
  if (!s) return null;
  if (s.includes(',')) {
    if (!/^\d{1,3}(\.\d{3})*,\d{1,2}$|^\d+,\d{1,2}$/.test(s)) return null;
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d+\.\d{1,2}$/.test(s)) {
    // ponto decimal: "5.30"
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  } else if (!/^\d+$/.test(s)) {
    return null;
  }
  return Math.round(parseFloat(s) * 100);
}

export const brl = (centavos) => fmtBRL.format((+centavos || 0) / 100);

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
