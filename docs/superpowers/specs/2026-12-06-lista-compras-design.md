# Lista de compras da mãe — projeto

Data: 2026-12-06

## Para que serve

A mãe reclama que, no dia das compras, sempre esquece alguma coisa. O app é o lugar onde ela anota, durante o mês, cada coisa que lembra que está faltando. No dia da compra, ela abre a lista no mercado e marca o que pegou. Ela também digita o preço de cada item e o app soma o total, porque às vezes ela leva o dinheiro contado.

**Dá certo se:** no mercado, tudo o que ela pensou durante o mês está na lista, ela sabe quanto a compra vai dar antes de sair de casa e quanto está dando antes de chegar ao caixa.

## Objetivos

- Anotar um item em poucos toques, a qualquer momento do mês, com sugestões dos itens que ela já anotou antes.
- **Conferir a casa:** antes de sair, passar cômodo por cômodo e tocar no que acabou.
- **Os de sempre:** os itens que ela compra todo mês entram na lista com um toque.
- **Previsão:** saber, antes de sair, quanto mais ou menos a compra vai dar, pelos preços da última vez.
- No mercado: marcar o item, digitar o preço de uma unidade, usar o contador −/+ e ver o total somado.
- **Setores automáticos:** a lista continua uma só, e o app mostra quantos itens faltam em cada setor (ex.: 🧽 2/4).
- Observação opcional em cada item ("o desnatado", "Tio João 5kg").
- Excluir um item na mão.
- **Gastos:** guardar o total de cada compra e mostrar mês a mês.
- Funcionar sem internet.

## Fora do escopo

- Lista compartilhada, conta ou login. Só ela usa, no celular dela.
- Orçamento ("levei R$ 200, quanto sobra"). Ela preferiu só o total.
- Mandar a lista pelo WhatsApp (o Bero não quis).
- Notificação de lembrete. Sem servidor, não funciona de forma confiável no Android.
- Várias listas e gráficos.
- Cópia de segurança (o Bero decidiu deixar sem, mesmo sabendo do risco abaixo).

## O que não pode acontecer (mesmo que o resto funcione)

- Ser confuso para ela: letra pequena, botões pequenos ou tela poluída.
- Sumir um item que ela anotou sem ela ter pedido.
- Depender de internet dentro do mercado.

## Limites

- Celular: Samsung Galaxy M23, Android, Chrome. A tela tem cerca de 412×915 em CSS.
- Os dados ficam só no celular. Se ela apagar os dados do Chrome ou desinstalar o app, tudo some, inclusive o histórico de gastos e os cômodos que ela personalizou.
- Publicado no GitHub Pages da conta joilson231, igual à oficina e ao Rastro. Só crio o repositório e publico com o ok do Bero.

## Formas de construir consideradas

1. **App web instalável (escolhida).** Publicado no GitHub Pages e instalado pelo Chrome ("Instalar app"). Funciona sem internet e as atualizações chegam sozinhas. É o mesmo modelo dos outros apps do Bero.
2. **APK Android nativo.** Precisaria do Android Studio, de liberar "fontes desconhecidas" no celular dela e de reinstalar a cada atualização, sem ganho para uma lista. Descartado.
3. **App pronto (Google Keep, Bring!).** Não tem preço com contador, total, previsão nem setores com 2/4. Descartado.

## As telas

Uma barra fixa embaixo com três botões: **📝 Lista**, **🏠 Conferir** e **📊 Gastos**. O app abre na Lista.

### 📝 Lista

```
┌──────────────────────────────────┐
│ Compras do mês                   │
│ Total R$ 47,80 · Previsão ~R$185 │
│ [O que está faltando?  ] [Adic.] │
│  🧽     🥬     🥩     🧴     📦    │
│ 2/4    0/3    1/1    0/2    1/1  │
├──────────────────────────────────┤
│ ☐ 🥬 Tomate    [−] 1 [+]  5,90?🗑 │
│ ☐ 🧽 Detergente[−] 2 [+]   ——  🗑 │
│      o de limão                  │
│ ✔ 🧽 Sabão em pó [−]1[+] 4,00  🗑 │
│ ✔ 🥩 Frango    [−] 1 [+] 19,90 🗑 │
│        [ Terminar compra ]       │
├──────────────────────────────────┤
│   📝 Lista   🏠 Conferir   📊 Gastos │
└──────────────────────────────────┘
```

- **Total:** soma de quantidade × preço dos itens **marcados**.
- **Previsão:** Total + (quantidade × último preço pago) dos itens **não marcados**. Os itens sem preço conhecido não entram na conta e o app avisa ("Previsão ~R$ 185 · 2 sem preço"). Se nenhum item tiver preço conhecido, a previsão não aparece.
- **Anotar:** o campo "O que está faltando?" mostra **sugestões** enquanto ela digita (até 5). Elas vêm de todo nome que ela já anotou, ignorando maiúsculas e acentos, sem repetir o que já está na lista. Cada sugestão tem um "×" para esquecer nomes digitados errado.
- **Item repetido:** se o item já está na lista, o app não duplica e destaca o que já existe.
- **Cada item:** caixa de marcar, símbolo do setor, nome, observação (em letra menor embaixo, se houver), contador **[−] n [+]** (começa em 1 e não desce de 1), campo de preço e lixeira.
- **Preço:** é o preço de **uma** unidade, no formato brasileiro ("5,30"). Quando o item já foi comprado antes, o campo vem com o último preço escrito em cinza, como dica. A dica não conta no Total. Só conta o preço que ela digitar ou confirmar.
- **Editar item:** tocar no nome abre um painel com nome, observação e setor. Se ela trocar o setor, o app lembra a escolha para aquele nome dali em diante.
- **Lixeira:** confirma antes ("Excluir café?").
- **Ordem:** os não marcados ficam em cima, na ordem em que foram anotados. Os marcados descem e ficam acinzentados.
- **Desmarcar:** o preço continua guardado, mas o item sai do Total.
- **Terminar compra:** confirma ("Tirar os 12 itens comprados? Total R$ 187,40"). Os itens marcados saem da lista. A compra (data, total, número de itens) vai para os Gastos, e o preço de cada item fica guardado como "último preço". Os não marcados continuam na lista.

### Setores

- São 8: 🧺 Mercearia, 🥬 Hortifrúti, 🥩 Carnes e frios, 🥛 Laticínios e padaria, 🧽 Limpeza, 🧴 Higiene, 🥤 Bebidas e 📦 Outros.
- O app já vem com um dicionário dos itens comuns do mercado brasileiro (umas 200 palavras). A comparação ignora maiúsculas e acentos e procura a palavra principal ("sabão em pó" → sabão → Limpeza). A escolha que ela fizer tem prioridade sobre o dicionário. O que não for reconhecido vai para 📦 Outros.
- **Faixa de setores:** fica acima da lista, com símbolo e contagem "comprados/total". Só aparecem setores que têm itens na lista. Quando um setor está completo, fica verde com ✔.
- **Filtro:** tocar num símbolo da faixa mostra só aquele setor (o símbolo fica destacado). Tocar de novo volta à lista completa. O Total continua o da compra inteira.

### 🏠 Conferir a casa

- **Primeiro cartão: ⭐ Os de sempre.** Funciona como um cômodo e tem o botão a mais "Colocar todos na lista", que adiciona de uma vez os que ainda não estão na lista e avisa quantos entraram ("5 itens colocados"). Vem com alguns itens básicos (arroz, feijão, café, açúcar, óleo, papel higiênico), e ela muda como quiser.
- Cômodos vêm prontos com itens comuns: Cozinha, Despensa, Geladeira, Banheiro e Lavanderia.
- Ela abre um cômodo e vê os itens. Tocar num item coloca ele na lista. Itens que já estão na lista aparecem com "✔ na lista".
- Ela pode adicionar e remover itens de cada cômodo, e isso fica guardado.

### 📊 Gastos

- Lista mês a mês, do mais recente para o mais antigo: "Dez/2026 — R$ 398,20 (2 compras)".
- Tocar no mês mostra cada compra: data, total e número de itens.

## Decisões minhas (o Bero pode mudar)

- Tudo o que está nas telas acima e não foi pedido explicitamente: ordem dos itens, item repetido, botão Terminar compra, "×" nas sugestões, filtro por setor, os 8 setores, os cômodos iniciais, o lugar de Os de sempre (primeiro cartão do Conferir) e o detalhe por compra nos Gastos.
- **Leitura fácil:** letra de pelo menos 18px, botões de pelo menos 48px e bom contraste.
- **Nome e ícone:** "Compras", com ícone de carrinho em verde.
- **Endereço:** repositório `joilson231/compras`, publicado em https://joilson231.github.io/compras/.

## Como vai ser feito (mesmo padrão da oficina)

- HTML, CSS e JavaScript puro, em módulos, sem etapa de build.
- Regras separadas da tela em `js/core/`, com testes `node --test`: total, previsão, contador, leitura do preço "5,30", sugestões, item repetido, setor (dicionário + escolha dela), contagem por setor, terminar compra, gastos por mês, cômodos e Os de sempre.
- Dados no `localStorage` em uma chave só, com número de versão do formato, para poder mudar o formato depois sem perder nada. O app pede `navigator.storage.persist()` para o Chrome não apagar os dados sozinho.
- `manifest.webmanifest` e `sw.js` com `VERSION`, para funcionar sem internet e atualizar quando houver versão nova.
- `?demo` carrega dados de exemplo para teste.
- Teste visual com `scripts/qa.mjs` (Edge sem janela) no tamanho 412×915, passando pelas três telas.
- README com o passo a passo para instalar no M23.

## Fica a critério de quem constrói

Cores, textos da lista vazia, a lista exata de palavras do dicionário e os itens iniciais de cada cômodo, desde que sejam itens comuns de casa brasileira.
