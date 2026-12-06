# Compras (lista da mãe) — plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** App web instalável no Android (Galaxy M23) para a mãe anotar as compras do mês, conferir a casa e, no mercado, marcar os itens com preço e quantidade e ver o total, a previsão, os setores e os gastos de cada mês.

**Architecture:** HTML, CSS e JS puro, em módulos ES, sem build. As regras ficam em `js/core/` (sem DOM, testadas com `node --test`) e alteram um objeto `estado` único. Esse objeto é salvo no `localStorage` por `js/data/armazem.js`. A tela (`js/ui/`) só desenha a partir do `estado` e chama as funções do core. É o mesmo padrão de `E:\IA\Sistema da oficina`, que serve de referência para o servidor, o QA e o service worker.

**Tech Stack:** JS ES2022 em módulos, Node 26 (`node --test`), Edge headless para o QA visual e GitHub Pages.

**Spec:** `E:\IA\lista de compras\docs\superpowers\specs\2026-12-06-lista-compras-design.md`

## Global Constraints

- Pasta do projeto: `E:\IA\lista de compras`. Nada de instalar pacotes npm: sem dependências.
- Todo texto da tela em português do Brasil.
- Dinheiro sempre em **centavos inteiros** no core. Só a tela formata com `brl()`.
- Letra de pelo menos 18px e alvos de toque de pelo menos 48px. Nada de rolagem lateral em 412×915.
- Funciona sem internet (service worker com `VERSION` em `sw.js`).
- Nome do app "Compras", ícone de carrinho em verde. Repositório `joilson231/compras`, em https://joilson231.github.io/compras/.
- Só criar o repositório remoto e dar push com o ok explícito do Bero (Task 9).
- Commits locais terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Preço digitado de jeitos diferentes:** "5,30", "5.30", "R$ 5,30", "5", "1.234,56", "abc" e vazio. Os válidos viram centavos. Os inválidos viram "sem preço", sem quebrar a tela nem zerar o total. Coberto na Task 1.
2. **Acento e maiúscula:** "Café" com "cafe" já na lista não duplica. "Sabao em po" cai em Limpeza. "Tomates" cai em Hortifrúti. Coberto nas Tasks 2 e 3.
3. **Terminar compra com item marcado sem preço:** conta zero no total e **não apaga** o último preço que já estava guardado para aquele item. Coberto na Task 4.
4. **Mês da compra pela hora local:** uma compra às 23h30 de 31/12 no Brasil conta em dezembro, não em janeiro (UTC). Coberto na Task 4.
5. **Dado salvo corrompido ou de formato antigo:** o app abre com estado novo e guarda o texto ruim em `compras-mae-quebrado`, sem tela branca. Coberto na Task 6.

---

## Estrutura de arquivos

```
index.html  manifest.webmanifest  sw.js  package.json  README.md  .gitignore
css/app.css
icons/icon-192.png  icons/icon-512.png  icons/icone.svg
js/app.js            # inicia, guarda o estado, troca de aba, salva após cada mudança
js/demo.js           # estadoDemo() para ?demo
js/core/texto.js     # normalizar, parsePreco, brl, uid
js/core/setores.js   # SETORES, DICIONARIO, setorDe
js/core/lista.js     # estado, itens, total, previsão, setores, terminar compra, sugestões
js/core/casa.js      # cômodos e Os de sempre
js/core/gastos.js    # porMes
js/data/armazem.js   # carregar/salvar no localStorage
js/ui/dom.js         # $, esc, perguntar(), painel(), aviso()
js/ui/lista.js       # tela Lista
js/ui/conferir.js    # tela Conferir
js/ui/gastos.js      # tela Gastos
scripts/serve.mjs  scripts/qa.mjs  scripts/fluxo-pagina.js
tests/texto.test.js  tests/setores.test.js  tests/lista.test.js  tests/compra.test.js  tests/casa.test.js  tests/armazem.test.js
```

## Formato do estado (todas as tasks usam)

```js
Estado = {
  versao: 1,
  seq: 0,                       // contador para a ordem de anotação
  itens: Item[],                // Item = { id, nome, obs: '', qtd: 1, preco: null | centavos, marcado: false, ordem: number }
  memoria: { [chave]: { nome, setor?: string, ultimoPreco?: centavos, oculto?: true } }, // chave = normalizar(nome)
  comodos: Comodo[],            // Comodo = { id, nome, icone, itens: string[] }   (o primeiro é 'sempre')
  compras: Compra[],            // Compra = { data: ISO string, total: centavos, itens: number }
}
```

---

### Task 1: Base do projeto e texto (normalizar, preço, reais)

**Files:**
- Create: `package.json` (`{"name":"compras","private":true,"type":"module","scripts":{"test":"node --test tests/"}}`), `.gitignore` (`node_modules/`, `qa-saida/`), `js/core/texto.js`
- Test: `tests/texto.test.js`

**Interfaces:**
- Produces: `normalizar(s: string): string`, `parsePreco(txt: string): number|null` (centavos), `brl(centavos: number): string`, `uid(): string`

- [ ] **Step 1:** `git init` em `E:\IA\lista de compras` e `git add docs` (a spec e este plano entram no primeiro commit).
- [ ] **Step 2: Escrever os testes que falham**

```js
test('normalizar tira acento, caixa e espaços extras', () => {
  assert.equal(normalizar('  Sabão   em PÓ '), 'sabao em po');
  assert.equal(normalizar('Café'), 'cafe');
});
test('parsePreco aceita o jeito brasileiro e variações', () => {
  for (const [t, c] of [['5,30', 530], ['5.30', 530], ['R$ 5,30', 530], ['5', 500], ['5,3', 530], ['1.234,56', 123456], ['0', 0], [' 19,9 ', 1990]])
    assert.equal(parsePreco(t), c, t);
});
test('parsePreco recusa o que não é preço', () => {
  for (const t of ['', '   ', 'abc', '-3', '5,30,1', null, undefined]) assert.equal(parsePreco(t), null, String(t));
});
test('brl formata centavos', () => {
  assert.equal(brl(530).replace(/\s/g, ' '), 'R$ 5,30');
  assert.equal(brl(123456).replace(/\s/g, ' '), 'R$ 1.234,56');
});
```

- [ ] **Step 3:** `npm test`. Esperado: FAIL (módulo não existe).
- [ ] **Step 4: Implementar `js/core/texto.js`.** `normalizar` usa `normalize('NFD')` e remove `\p{Diacritic}`. `parsePreco` tira "R$" e espaços. Se houver vírgula, os pontos são milhar. Sem vírgula, um ponto seguido de 1 ou 2 dígitos é decimal. O resultado é arredondado para centavos inteiros (`Math.round`). `brl` usa `Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'})` sobre `c/100`. `uid` funciona como na oficina (`js/core/format.js`).
- [ ] **Step 5:** `npm test`. Esperado: PASS.
- [ ] **Step 6:** Commit `chore: base do projeto, spec, plano e funções de texto`.

### Task 2: Setores e dicionário

**Files:**
- Create: `js/core/setores.js`
- Test: `tests/setores.test.js`

**Interfaces:**
- Consumes: `normalizar`
- Produces: `SETORES: {id, icone, nome}[]` na ordem `mercearia 🧺 Mercearia, hortifruti 🥬 Hortifrúti, carnes 🥩 Carnes e frios, laticinios 🥛 Laticínios e padaria, limpeza 🧽 Limpeza, higiene 🧴 Higiene, bebidas 🥤 Bebidas, outros 📦 Outros`; `DICIONARIO: {[chaveNormalizada]: setorId}`; `setorDe(nome: string, memoria: object): string`

- [ ] **Step 1: Testes que falham**

```js
test('reconhece itens comuns, com acento, plural e várias palavras', () => {
  const m = {};
  assert.equal(setorDe('Detergente', m), 'limpeza');
  assert.equal(setorDe('sabao em po', m), 'limpeza');
  assert.equal(setorDe('Tomates', m), 'hortifruti');
  assert.equal(setorDe('Papel Higiênico', m), 'higiene');
  assert.equal(setorDe('Arroz Tio João 5kg', m), 'mercearia');
  assert.equal(setorDe('Leite desnatado', m), 'laticinios');
  assert.equal(setorDe('Polenguinho', m), 'outros');
});
test('a escolha dela tem prioridade', () => {
  assert.equal(setorDe('Polenguinho', { polenguinho: { nome: 'Polenguinho', setor: 'laticinios' } }), 'laticinios');
});
test('todo setor do dicionário existe e há pelo menos 150 palavras', () => {
  const ids = SETORES.map((s) => s.id);
  assert.ok(Object.values(DICIONARIO).every((s) => ids.includes(s)));
  assert.ok(Object.keys(DICIONARIO).length >= 150);
});
```

- [ ] **Step 2:** Rodar. Esperado: FAIL.
- [ ] **Step 3: Implementar.** Primeiro, `memoria[normalizar(nome)].setor`, se existir. Depois, o dicionário: procurar sequências contíguas de palavras do nome normalizado, **da mais longa para a mais curta, da esquerda para a direita**. Cada sequência é testada como está e sem o "s" final. Por fim, `'outros'`. As chaves do dicionário já vêm normalizadas. Cobrir itens comuns de mercado brasileiro em todos os setores (mínimo 150).
- [ ] **Step 4:** Rodar. Esperado: PASS.
- [ ] **Step 5:** Commit `feat: setores automáticos por dicionário`.

### Task 3: Lista — itens, total, previsão, contagem por setor

**Files:**
- Create: `js/core/lista.js`
- Test: `tests/lista.test.js`

**Interfaces:**
- Consumes: `normalizar`, `uid`, `setorDe`, `SETORES`; `comodosIniciais()` da Task 5 (até lá, `novoEstado` usa `comodos: []` e a Task 5 troca para os cômodos iniciais)
- Produces:
  - `novoEstado(): Estado`
  - `adicionar(e, nome): {item, repetido: boolean} | null`. Nome vazio ou só espaços → `null`. Se já existe na lista (comparando por `normalizar`) → `{item: oExistente, repetido: true}` sem criar outro. Ao adicionar, grava ou atualiza `memoria[chave].nome` e remove `oculto`.
  - `remover(e, id)`, `marcar(e, id, sim: boolean)`
  - `mudarQtd(e, id, delta)`: fica entre 1 e 99
  - `definirPreco(e, id, centavos|null)`
  - `editar(e, id, {nome?, obs?, setor?})`: o setor vai para `memoria[chave].setor`. Se o nome mudar, a memória do nome novo é criada.
  - `setorDoItem(e, item): string`
  - `ordenados(e, filtro?: setorId): Item[]`: não marcados por `ordem` crescente, depois marcados por `ordem`. Com filtro, só aquele setor.
  - `total(e): centavos`: soma de `qtd × preco` dos marcados com preço
  - `previsao(e): {valor: centavos, semPreco: number} | null`
  - `contagemSetores(e): {setor, feitos, total}[]`: na ordem de `SETORES`, só setores com itens

- [ ] **Step 1: Testes que falham**

```js
test('anotar ignora vazio e não duplica com acento/caixa diferente', () => {
  const e = novoEstado();
  assert.equal(adicionar(e, '   '), null);
  const a = adicionar(e, 'Café');
  const b = adicionar(e, ' cafe ');
  assert.equal(b.repetido, true); assert.equal(b.item.id, a.item.id); assert.equal(e.itens.length, 1);
});
test('contador fica entre 1 e 99', () => {
  const e = novoEstado(); const { item } = adicionar(e, 'Leite');
  mudarQtd(e, item.id, -1); assert.equal(item.qtd, 1);
  mudarQtd(e, item.id, +2); assert.equal(item.qtd, 3);
  mudarQtd(e, item.id, +500); assert.equal(item.qtd, 99);
});
test('total soma só os marcados com preço, sem erro de centavos', () => {
  const e = novoEstado();
  const l = adicionar(e, 'Leite').item; mudarQtd(e, l.id, 2); definirPreco(e, l.id, 530); marcar(e, l.id, true);
  const a = adicionar(e, 'Arroz').item; definirPreco(e, a.id, 2790);               // não marcado
  const c = adicionar(e, 'Café').item; marcar(e, c.id, true);                       // marcado sem preço
  const x = adicionar(e, 'Bala').item; mudarQtd(e, x.id, 2); definirPreco(e, x.id, 10); marcar(e, x.id, true);
  assert.equal(total(e), 1080);
});
test('previsão usa preço digitado, senão o último preço, e conta os sem preço', () => {
  const e = novoEstado();
  const l = adicionar(e, 'Leite').item; mudarQtd(e, l.id, 3); e.memoria.leite.ultimoPreco = 500;
  const a = adicionar(e, 'Arroz').item; definirPreco(e, a.id, 2790); marcar(e, a.id, true);
  adicionar(e, 'Polenguinho');
  assert.deepEqual(previsao(e), { valor: 4290, semPreco: 1 });
});
test('sem nenhum preço conhecido não há previsão', () => {
  const e = novoEstado(); adicionar(e, 'Café');
  assert.equal(previsao(e), null);
});
test('marcados descem; filtro por setor; contagem 2/4', () => {
  const e = novoEstado();
  const d = adicionar(e, 'Detergente').item; adicionar(e, 'Tomate'); const s = adicionar(e, 'Sabão em pó').item;
  marcar(e, d.id, true);
  assert.deepEqual(ordenados(e).map((i) => i.nome), ['Tomate', 'Sabão em pó', 'Detergente']);
  assert.deepEqual(ordenados(e, 'limpeza').map((i) => i.nome), ['Sabão em pó', 'Detergente']);
  assert.deepEqual(contagemSetores(e), [{ setor: 'hortifruti', feitos: 0, total: 1 }, { setor: 'limpeza', feitos: 1, total: 2 }]);
  marcar(e, s.id, false);
});
test('mudar o setor de um item fica lembrado para o nome', () => {
  const e = novoEstado(); const p = adicionar(e, 'Polenguinho').item;
  editar(e, p.id, { setor: 'laticinios', obs: 'o de 8' });
  assert.equal(setorDoItem(e, p), 'laticinios'); assert.equal(p.obs, 'o de 8');
  remover(e, p.id); const p2 = adicionar(e, 'polenguinho').item;
  assert.equal(setorDoItem(e, p2), 'laticinios');
});
```

- [ ] **Step 2:** Rodar. Esperado: FAIL.
- [ ] **Step 3:** Implementar `js/core/lista.js` com as assinaturas acima. As funções alteram `e` no lugar. Regra da previsão: item marcado ou não, com `preco` → `qtd × preco`; sem `preco`, mas com `memoria[chave].ultimoPreco` → `qtd × ultimoPreco`; senão, `semPreco++`. Retorna `null` se nenhum item contribuiu.
- [ ] **Step 4:** Rodar. Esperado: PASS.
- [ ] **Step 5:** Commit `feat: lista com contador, total, previsão e setores`.

### Task 4: Terminar compra, sugestões e gastos por mês

**Files:**
- Modify: `js/core/lista.js`
- Create: `js/core/gastos.js`
- Test: `tests/compra.test.js`

**Interfaces:**
- Produces:
  - `terminarCompra(e, agora: Date = new Date()): {itens: number, total: centavos}`. Remove os marcados. Para cada marcado com `preco`, grava `memoria[chave].ultimoPreco = preco`. Os sem preço **não** apagam o `ultimoPreco` anterior. Se havia pelo menos 1 marcado, faz push em `e.compras` de `{data: agora.toISOString(), total, itens}`. Com 0 marcados, nada muda e retorna `{itens: 0, total: 0}`.
  - `resumoTerminar(e): {itens, total}`: números para a pergunta de confirmação
  - `sugestoes(e, texto, max = 5): string[]`. Nomes da memória que não estão `oculto` nem já na lista. Primeiro os que **começam** com o texto normalizado, depois os que o **contêm**, cada grupo em ordem alfabética. Texto vazio → `[]`.
  - `esquecer(e, nome)`: marca `memoria[chave].oculto = true` (guarda setor e preço)
  - `porMes(compras: Compra[]): {mes: 'AAAA-MM', rotulo: 'Dez/2026', total, compras: Compra[]}[]`. Usa o **mês local**, do mais recente para o mais antigo. Dentro do mês, as compras vão da mais recente para a mais antiga.

- [ ] **Step 1: Testes que falham**

```js
test('terminar compra tira marcados, guarda último preço e registra a compra', () => {
  const e = novoEstado();
  const l = adicionar(e, 'Leite').item; mudarQtd(e, l.id, 3); definirPreco(e, l.id, 530); marcar(e, l.id, true);
  const c = adicionar(e, 'Café').item; e.memoria.cafe.ultimoPreco = 1890; marcar(e, c.id, true); // sem preço agora
  adicionar(e, 'Tomate');
  assert.deepEqual(resumoTerminar(e), { itens: 2, total: 1590 });
  const r = terminarCompra(e, new Date('2026-12-10T15:00:00'));
  assert.deepEqual(r, { itens: 2, total: 1590 });
  assert.deepEqual(e.itens.map((i) => i.nome), ['Tomate']);
  assert.equal(e.memoria.leite.ultimoPreco, 530);
  assert.equal(e.memoria.cafe.ultimoPreco, 1890);
  assert.equal(e.compras.length, 1);
});
test('terminar sem nada marcado não registra compra', () => {
  const e = novoEstado(); adicionar(e, 'Tomate');
  assert.deepEqual(terminarCompra(e), { itens: 0, total: 0 }); assert.equal(e.compras.length, 0);
});
test('sugestões: começo primeiro, sem acento, sem as da lista e sem as esquecidas', () => {
  const e = novoEstado();
  for (const n of ['Café', 'Açúcar', 'Pão de queijo', 'Cafeteira', 'Bolacha de café', 'Caqui']) { const { item } = adicionar(e, n); remover(e, item.id); }
  adicionar(e, 'Caqui');
  assert.deepEqual(sugestoes(e, 'caf'), ['Café', 'Cafeteira', 'Bolacha de café']);
  esquecer(e, 'Cafeteira');
  assert.deepEqual(sugestoes(e, 'CAF'), ['Café', 'Bolacha de café']);
  assert.deepEqual(sugestoes(e, ''), []);
  adicionar(e, 'cafeteira'); assert.equal(e.memoria.cafeteira.oculto, undefined);
});
test('gastos por mês usam a hora local', () => {
  const dez = new Date(2026, 11, 31, 23, 30).toISOString();
  const nov = new Date(2026, 10, 5, 10, 0).toISOString();
  const dez2 = new Date(2026, 11, 2, 9, 0).toISOString();
  const m = porMes([{ data: nov, total: 41200, itens: 20 }, { data: dez2, total: 10000, itens: 5 }, { data: dez, total: 29820, itens: 12 }]);
  assert.deepEqual(m.map((x) => [x.mes, x.rotulo, x.total, x.compras.length]), [['2026-12', 'Dez/2026', 39820, 2], ['2026-11', 'Nov/2026', 41200, 1]]);
  assert.equal(m[0].compras[0].data, dez);
});
```

- [ ] **Step 2:** Rodar. Esperado: FAIL.
- [ ] **Step 3:** Implementar as funções acima. Os rótulos dos meses são fixos: `Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez`.
- [ ] **Step 4:** Rodar. Esperado: PASS.
- [ ] **Step 5:** Commit `feat: terminar compra, sugestões e gastos por mês`.

### Task 5: Cômodos e Os de sempre

**Files:**
- Create: `js/core/casa.js`
- Modify: `js/core/lista.js` (`novoEstado` passa a usar `comodosIniciais()`)
- Test: `tests/casa.test.js`

**Interfaces:**
- Produces:
  - `comodosIniciais(): Comodo[]`. Ordem e ids fixos: `sempre ⭐ Os de sempre` [Arroz, Feijão, Café, Açúcar, Óleo, Papel higiênico], `cozinha 🍳 Cozinha`, `despensa 🥫 Despensa`, `geladeira 🧊 Geladeira`, `banheiro 🚿 Banheiro`, `lavanderia 🧺 Lavanderia`. Os outros cômodos vêm com 5 a 10 itens comuns cada, à escolha de quem constrói.
  - `naLista(e, nome): boolean`
  - `colocarNaLista(e, nome): {item, repetido} | null` (reaproveita `adicionar`)
  - `colocarTodos(e, comodoId): number`: quantos entraram (os que já estavam não contam)
  - `adicionarAoComodo(e, comodoId, nome): boolean`: falso se vazio ou repetido no cômodo (por `normalizar`)
  - `removerDoComodo(e, comodoId, nome)`

- [ ] **Step 1: Testes que falham**

```js
test('Os de sempre vem primeiro e com os básicos', () => {
  const c = comodosIniciais();
  assert.equal(c[0].id, 'sempre');
  assert.deepEqual(c.map((x) => x.id), ['sempre', 'cozinha', 'despensa', 'geladeira', 'banheiro', 'lavanderia']);
  assert.ok(c[0].itens.includes('Papel higiênico'));
  assert.ok(c.slice(1).every((x) => x.itens.length >= 5));
});
test('colocar todos só conta os que entraram', () => {
  const e = novoEstado(); adicionar(e, 'cafe');
  assert.equal(colocarTodos(e, 'sempre'), 5);
  assert.equal(colocarTodos(e, 'sempre'), 0);
  assert.equal(naLista(e, 'CAFÉ'), true);
});
test('editar um cômodo não aceita vazio nem repetido', () => {
  const e = novoEstado();
  assert.equal(adicionarAoComodo(e, 'banheiro', 'Fio dental'), true);
  assert.equal(adicionarAoComodo(e, 'banheiro', 'fio Dental'), false);
  assert.equal(adicionarAoComodo(e, 'banheiro', '  '), false);
  removerDoComodo(e, 'banheiro', 'FIO DENTAL');
  assert.equal(e.comodos.find((c) => c.id === 'banheiro').itens.some((n) => normalizar(n) === 'fio dental'), false);
});
```

- [ ] **Step 2:** Rodar. Esperado: FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test`. Esperado: tudo PASS, incluindo as tasks anteriores.
- [ ] **Step 5:** Commit `feat: cômodos para conferir a casa e Os de sempre`.

### Task 6: Armazenamento e a casca do app (abas, servidor, instalação)

**Files:**
- Create: `js/data/armazem.js`, `tests/armazem.test.js`, `index.html`, `css/app.css`, `js/ui/dom.js`, `js/app.js`, `js/demo.js`, `manifest.webmanifest`, `sw.js`, `icons/icone.svg`, `icons/icon-192.png`, `icons/icon-512.png`
- Copy: `scripts/serve.mjs` de `E:\IA\Sistema da oficina\scripts\serve.mjs` (sem mudanças)

**Interfaces:**
- Produces:
  - `carregar(guarda = globalThis.localStorage): Estado` e `salvar(e, guarda = globalThis.localStorage)`. A chave é `compras-mae`. Se o JSON for inválido ou não tiver `versao`, copia o texto para `compras-mae-quebrado` e devolve `novoEstado()`. Se for válido, junta com `novoEstado()` (campos que faltarem ganham o padrão). `carregar` chama `navigator.storage?.persist?.()` dentro de try.
  - `dom.js`: `$`, `$$`, `esc` (como na oficina); `perguntar(texto, sim = 'Sim', nao = 'Cancelar'): Promise<boolean>` (janela própria, sem `confirm()` nativo); `painel(titulo, html): {el, fechar}` (folha que sobe de baixo); `aviso(texto)` (mensagem por 2,5s).
  - `app.js`: exporta `app = {estado, aba, filtro}` e `mudou()`, que salva e redesenha a aba atual. Abas na barra `#abas`: `lista` 📝 Lista, `conferir` 🏠 Conferir, `gastos` 📊 Gastos. A aba vem do `location.hash`, com padrão `lista`. Com `?demo`, usa `estadoDemo()` e **não salva**.
  - `estadoDemo(): Estado`: uns 12 itens em 5 setores, alguns marcados com preço, 1 com observação, `ultimoPreco` em vários e 3 compras em 2 meses.

- [ ] **Step 1: Testes que falham (`tests/armazem.test.js`, com uma guarda falsa `{getItem, setItem}` em Map)**

```js
test('salvar e carregar devolvem o mesmo estado', () => { /* adicionar 'Café', salvar, carregar → itens[0].nome === 'Café' */ });
test('sem nada salvo começa com estado novo e os cômodos', () => { /* carregar(vazia).comodos[0].id === 'sempre' */ });
test('JSON quebrado não trava e é guardado à parte', () => {
  const g = guardaFalsa({ 'compras-mae': '{quebrado' });
  const e = carregar(g);
  assert.equal(e.itens.length, 0);
  assert.equal(g.getItem('compras-mae-quebrado'), '{quebrado');
});
```

- [ ] **Step 2:** Rodar. Esperado: FAIL.
- [ ] **Step 3:** Implementar `armazem.js`. Rodar `npm test`. Esperado: PASS.
- [ ] **Step 4: Casca da tela.** `index.html` com `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, `theme-color` verde, `#tela` e `#abas` fixa embaixo (3 botões com rótulo, cada um com pelo menos 56px de altura). `app.js` registra `sw.js`. `sw.js` segue o modelo da oficina (`VERSION = 'compras-v1'`, `APP_FILES` com todos os arquivos do app, cache primeiro). `manifest.webmanifest`: `name` "Compras", `short_name` "Compras", `lang` pt-BR, `display` standalone, `start_url` e `scope` `./`, ícones 192 e 512 (o de 512 com `"purpose": "any maskable"`). O ícone é um carrinho branco sobre verde em `icone.svg`, e os PNGs são gerados pelo Edge headless (screenshot do SVG em 192 e 512). Cada tela ainda mostra só o seu título.
- [ ] **Step 5: Verificar.** `node scripts/serve.mjs` e abrir `http://localhost:8080/?demo`. As 3 abas trocam de tela e o console fica sem erro.
- [ ] **Step 6:** Commit `feat: armazenamento, abas, instalação e funcionamento offline`.

### Task 7: Tela Lista

**Files:**
- Create: `js/ui/lista.js`
- Modify: `css/app.css`

**Interfaces:**
- Consumes: tudo de `lista.js` e `setores.js`; `app`, `mudou`; `perguntar`, `painel`, `aviso`; `parsePreco`, `brl`
- Produces: `desenharLista(el: HTMLElement)`

O que a tela precisa ter (conforme a spec, seção "📝 Lista"):
- [ ] **Step 1: Topo fixo.** "Compras do mês", depois `Total R$ x` e, se `previsao(e)` não for null, `Previsão ~R$ y` (com `· n sem preço` quando `semPreco > 0`).
- [ ] **Step 2: Anotar.** Campo "O que está faltando?" e botão Adicionar (Enter também adiciona). Sob o campo aparecem até 5 `sugestoes`, como botões grandes, cada um com um "×" separado que chama `esquecer`. Item repetido: rola até ele, destaca por 1,5s e mostra `aviso('Café já está na lista')`. Depois de adicionar, limpa o campo e mantém o foco.
- [ ] **Step 3: Faixa de setores.** Mostra `contagemSetores`: ícone grande e `feitos/total` embaixo. Setor completo fica verde com ✔. Tocar alterna `app.filtro`, e o botão ativo fica destacado. Se o filtro esvaziar, volta para null.
- [ ] **Step 4: Linha do item.** Caixa de marcar, ícone do setor, nome (com a `obs` menor embaixo), `[−] n [+]`, campo de preço e lixeira. O campo de preço usa `inputmode="decimal"`, com o placeholder `última: 5,30` quando houver `ultimoPreco` e `R$` quando não houver. O preço é gravado no `change`/`blur` via `parsePreco`. Valor inválido limpa o campo e mostra `aviso('Preço não entendido')`. Marcado = acinzentado e risco no nome, e o campo de preço continua editável. Os redesenhos não podem tirar o foco do campo de preço enquanto ela digita (só redesenhar a linha ou o topo, ou redesenhar no `change`).
- [ ] **Step 5: Painel do item** (toque no nome). Campos nome e observação e os 8 setores como botões. Salvar chama `editar`.
- [ ] **Step 6: Lixeira** → `perguntar('Excluir café?', 'Excluir')`. **Terminar compra** (botão no fim da lista, só aparece com pelo menos 1 marcado) → `perguntar('Tirar os 12 itens comprados? Total R$ 187,40', 'Terminar')`, depois `terminarCompra` e `aviso('Compra guardada nos Gastos')`.
- [ ] **Step 7: Lista vazia:** "Nada anotado ainda. Quando lembrar de algo que acabou, escreva aqui em cima."
- [ ] **Step 8: Verificar** em `?demo` com o DevTools em 412×915: sem rolagem lateral com o nome "Sabão em pó líquido concentrado para roupas brancas e coloridas"; total e previsão batem com o demo; marcar, contador, preço "5,30", lixeira, filtro e terminar funcionam e persistem após recarregar (sem `?demo`).
- [ ] **Step 9:** Commit `feat: tela da lista`.

### Task 8: Telas Conferir e Gastos

**Files:**
- Create: `js/ui/conferir.js`, `js/ui/gastos.js`
- Modify: `css/app.css`

**Interfaces:**
- Consumes: `casa.js`, `porMes`, `brl`, `dom.js`, `app`, `mudou`
- Produces: `desenharConferir(el)`, `desenharGastos(el)`

- [ ] **Step 1: Conferir.** Cartões dos cômodos, com o ⭐ Os de sempre primeiro. Tocar abre o cômodo: lista de itens como botões grandes. Os que já estão na lista mostram "✔ na lista" e ficam desabilitados. Tocar adiciona com `aviso('Arroz anotado')`. Em Os de sempre há também o botão "Colocar todos na lista" → `aviso('5 itens colocados')`, ou `'Todos já estão na lista'` quando for 0. No fim de cada cômodo: o campo "Acrescentar neste cômodo" e o modo "Editar", que mostra × em cada item para `removerDoComodo`.
- [ ] **Step 2: Gastos.** `porMes(e.compras)`: "Dez/2026 — R$ 398,20 (2 compras)". Tocar expande as compras daquele mês: data `dd/mm`, total e "12 itens". Sem compras: "Quando terminar uma compra, o total aparece aqui."
- [ ] **Step 3: Verificar** em `?demo` a 412×915: colocar itens de um cômodo aparece na Lista, colocar todos dá o aviso certo e os Gastos mostram 2 meses.
- [ ] **Step 4:** Commit `feat: conferir a casa e gastos por mês`.

### Task 9: QA visual, README e publicação

**Files:**
- Create: `scripts/qa.mjs` (adaptado da oficina), `scripts/fluxo-pagina.js`, `README.md`

- [ ] **Step 1: `qa.mjs`.** Mesmo esquema da oficina (Edge headless via DevTools), com tela 412×915, `deviceScaleFactor` 2,625, mobile e toque. Título esperado: "Compras". A tela está pronta quando há `#abas button`. Cenários: `01-lista` (`?demo`), `02-filtro` (`?demo` + clique no primeiro setor), `03-item` (`?demo` + clique no primeiro nome), `04-conferir` (`?demo#conferir`), `05-comodo` (`?demo#conferir` + abrir o primeiro cartão), `06-gastos` (`?demo#gastos`), `07-vazio` (sem demo) e `08-fluxo` (sem demo, roda `fluxo-pagina.js`). Falha se houver exceção, erro no console ou rolagem lateral.
- [ ] **Step 2: `fluxo-pagina.js`.** Simula o mês inteiro numa página vazia: anota "Café", "cafe" (precisa continuar 1 item), "Detergente"; vai em Conferir → Os de sempre → Colocar todos; volta, marca Café com qtd 2 e preço "18,90", confirma Terminar compra; confere que os Gastos mostram R$ 37,80 e que a sugestão para "caf" mostra "Café". Retorna `'ok'` ou lança erro.
- [ ] **Step 3:** `node scripts/serve.mjs` em segundo plano e `node scripts/qa.mjs qa-saida`. Esperado: todos ✔. Olhar as 8 fotos: letra legível, nada cortado, faixa de setores sem poluir.
- [ ] **Step 4: README** (como o da oficina). Comandos (`npm test`, servir, QA), o aviso de trocar `VERSION` no `sw.js` a cada publicação e o passo a passo de instalação no M23: abrir o link no Chrome → menu ⋮ → "Instalar app" (ou "Adicionar à tela inicial") → abrir pelo ícone "Compras". Também o aviso de que limpar os dados do Chrome apaga a lista e os gastos.
- [ ] **Step 5:** Commit `chore: QA visual e README`.
- [ ] **Step 6: Pedir o ok do Bero** para criar `joilson231/compras` (público, necessário para o GitHub Pages grátis) e publicar. Com o ok: `gh repo create joilson231/compras --public --source . --push`, ativar Pages na branch `main` pela raiz (`gh api -X POST repos/joilson231/compras/pages -f "source[branch]=main" -f "source[path]=/"`), esperar o deploy e rodar `QA_BASE=https://joilson231.github.io/compras/ node scripts/qa.mjs qa-saida 01 04 06`. Esperado: ✔.
