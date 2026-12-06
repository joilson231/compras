# Compras — lista de compras do mês

App web para o celular Android (instalado pelo Chrome). Funciona sem internet e guarda tudo só no próprio celular.

- **📝 Lista:** anotar o que está faltando (com sugestões), marcar no mercado, contador −/+, preço, total, previsão e setores (🧽 2/4).
- **🏠 Conferir:** ⭐ Os de sempre e os cômodos da casa. Tocar no que acabou coloca na lista.
- **📊 Gastos:** total de cada mês.

## Instalar no celular (Galaxy M23)

1. No celular, abra o **Chrome** e entre em https://joilson231.github.io/compras/
2. Toque no menu **⋮** (canto de cima) → **Instalar app** (ou **Adicionar à tela inicial**) → **Instalar**.
3. O ícone verde **Compras** aparece na tela inicial. Abra sempre por ele.

⚠️ A lista e os gastos ficam guardados só no celular. Se apagar os dados do Chrome ou desinstalar o app, eles somem.

## Para quem mexe no código

- **Testes das regras:** `npm test`
- **Rodar no PC:** `node scripts/serve.mjs 8090` e abrir http://localhost:8090 (`?demo` carrega dados de exemplo, que não são salvos)
- **Teste visual no tamanho do M23:** com o servidor rodando, `node scripts/qa.mjs qa-saida` (fotos em `qa-saida/`). Para testar o site publicado: `QA_BASE=https://joilson231.github.io/compras/ node scripts/qa.mjs qa-saida`
- **Publicar uma versão nova:** troque `VERSION` em `sw.js` (ex.: `compras-v2`) antes de enviar, senão o celular continua com a versão antiga guardada.
- Projeto e plano: `docs/superpowers/`
