# Zap Catálogo — Kit de Cardápio & Pedido no WhatsApp

Modelo base **100% configurável** feito para vender para pequenos negócios locais (hamburguerias, marmitarias, docerias, açaí, etc.) com **custo R\$ 0 de hospedagem**.

## Como rodar localmente
Como o projeto carrega o `config.json` via `fetch`, abra usando um servidor local simples (não apenas clicando duas vezes no `index.html`):

- **VS Code:** extensão *Live Server* → clique em **Go Live**
- **Python:**
  ```powershell
  python -m http.server 8000
  ```
  Depois acesse `http://localhost:8000`.
- **Node:**
  ```powershell
  npx serve .
  ```

## Como gerar um cliente novo automaticamente (Node.js)
Rode o gerador interativo na raiz do projeto:
```powershell
node scripts/new-client.mjs
```
Ele cria uma pasta pronta em `clients/<nome-da-loja>/` com `config.json` personalizado.

## Como conectar ao Google Sheets (para o cliente editar preços sozinho)
1. Crie uma planilha no Google Sheets com as colunas na primeira linha:
   `id,category,name,description,price,badge,image,emoji,available`
2. Vá em **Arquivo → Compartilhar → Publicar na Web**, escolha a aba e selecione formato **Valores separados por vírgula (.csv)**.
3. Cole o link gerado no campo `store.sheetCsvUrl` do `config.json`.
   - Para pausar um item sem apagar, basta colocar `nao` na coluna `available`.

## Como adaptar para um novo cliente manualmente
1. Duplique a pasta do projeto (ou crie uma branch/repositório por cliente).
2. Edite apenas o arquivo `config.json`:
   - `store.name`, `tagline`, `whatsapp` (com DDI `55` + DDD + número, só dígitos)
   - `primaryColor` e `accentColor` (cores da marca do cliente)
   - `deliveryFee`, `minOrder`, `estimatedTime`
   - `categories` e `products`
3. Suba de graça no **GitHub Pages**, **Vercel** ou **Cloudflare Pages**.

## Roteiro simples para conseguir os primeiros clientes (R\$ 0 de anúncio)
1. Suba esta demo com um link público (ex.: `seuusuario.github.io/cardapio-demo`).
2. Procure no Instagram/Google Maps da sua cidade **5 comércios por dia** que só atendem no WhatsApp ou reclamam de taxa de app.
3. Envie uma mensagem curta e direta:
   > "Oi [Nome]! Tudo bem? Vi o perfil de vocês e montei um modelo de cardápio digital sem taxa por pedido que já manda o pedido organizado direto pro WhatsApp de vocês. Posso te mandar o link pra você testar no celular?"
4. Quando o cliente responder, mande o link da demo.
5. Sugestão de preço inicial para fazer caixa rápido: **R\$ 150 a R\$ 250** pela configuração + publicação (ou **R\$ 49/mês** para atualizar preços/itens).
