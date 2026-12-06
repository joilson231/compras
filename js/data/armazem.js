// Guarda o estado no próprio celular (localStorage), numa chave só.
import { novoEstado } from '../core/lista.js';

const CHAVE = 'compras-mae';
const QUEBRADO = 'compras-mae-quebrado';

export function carregar(guarda = globalThis.localStorage) {
  try { globalThis.navigator?.storage?.persist?.(); } catch { /* opcional */ }
  let texto = null;
  try { texto = guarda?.getItem(CHAVE) ?? null; } catch { return novoEstado(); }
  if (texto == null) return novoEstado();
  let salvo = null;
  try { salvo = JSON.parse(texto); } catch { salvo = null; }
  if (!salvo || typeof salvo !== 'object' || Array.isArray(salvo) || !salvo.versao) {
    try { guarda.setItem(QUEBRADO, texto); } catch { /* sem espaço */ }
    return novoEstado();
  }
  const base = novoEstado();
  return {
    ...base, ...salvo,
    itens: Array.isArray(salvo.itens) ? salvo.itens : base.itens,
    memoria: salvo.memoria && typeof salvo.memoria === 'object' ? salvo.memoria : base.memoria,
    comodos: Array.isArray(salvo.comodos) && salvo.comodos.length ? salvo.comodos : base.comodos,
    compras: Array.isArray(salvo.compras) ? salvo.compras : base.compras,
  };
}

// Devolve false se o celular não deixou gravar.
export function salvar(e, guarda = globalThis.localStorage) {
  try { guarda.setItem(CHAVE, JSON.stringify(e)); return true; } catch { return false; }
}
