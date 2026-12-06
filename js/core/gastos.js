// Gastos: o total de cada compra agrupado por mês (pela hora do celular, não UTC).

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export function porMes(compras) {
  const meses = new Map();
  for (const c of compras) {
    const d = new Date(c.data);
    const mes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!meses.has(mes)) meses.set(mes, { mes, rotulo: `${MESES[d.getMonth()]}/${d.getFullYear()}`, total: 0, compras: [] });
    const m = meses.get(mes);
    m.total += c.total;
    m.compras.push(c);
  }
  const lista = [...meses.values()].sort((a, b) => b.mes.localeCompare(a.mes));
  for (const m of lista) m.compras.sort((a, b) => b.data.localeCompare(a.data));
  return lista;
}
