<div align="center">

# ⚡ Zap Catálogo

**Sistema de Cardápio Digital e Agendamento Online com envio automático para o WhatsApp.**  
Zero comissão por pedido • Hospedagem R\$ 0 • 100% configurável via JSON ou Google Sheets

[![Demo Cardápio](https://img.shields.io/badge/Demo-Card%C3%A1pio%20Digital-e11d48?style=for-the-badge)](https://gustavinzx.github.io/zap-catalogo/)
[![Demo Agendamento](https://img.shields.io/badge/Demo-Agendamento%20Online-d97706?style=for-the-badge)](https://gustavinzx.github.io/zap-catalogo/demo-agendamento/)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)

</div>

---

## 🌐 Demos ao Vivo

| Modelo | Ideal para | Link |
| :--- | :--- | :--- |
| **Cardápio Digital** | Hamburguerias, marmitarias, docerias, açaiterias | [Acessar Demo 1](https://gustavinzx.github.io/zap-catalogo/) |
| **Agendamento Online** | Barbearias, salões, clínicas de estética, pet shops | [Acessar Demo 2](https://gustavinzx.github.io/zap-catalogo/demo-agendamento/) |

---

## ✨ Funcionalidades

- **Design Mobile-First:** interface estilo aplicativo nativo com busca em tempo real e filtro por categorias.
- **Pedido Estruturado no WhatsApp:** calcula subtotal, taxa de entrega/retirada, troco e envia a mensagem pronta via `wa.me`.
- **Integração com Google Sheets (CSV):** o lojista altera preços, descrições e disponibilidade direto na planilha, sem mexer em código.
- **Gerador Automático de Clientes:** script em Node.js que cria uma pasta pronta para cada novo negócio em segundos.
- **Custo Zero de Infraestrutura:** roda estático no GitHub Pages, Vercel ou Cloudflare Pages.

---

## 📁 Estrutura do Projeto

```text
zap-catalogo/
├── index.html              # Cardápio Digital (Demo 1)
├── styles.css              # Estilos do Cardápio
├── app.js                  # Lógica do carrinho, CSV e WhatsApp
├── config.json             # Configuração da loja, tema e produtos
├── demo-agendamento/       # Agendamento de Serviços (Demo 2)
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── config.json
└── scripts/
    └── new-client.mjs      # Gerador interativo de novos clientes
```

---

## 🚀 Como Rodar Localmente

> Como o projeto carrega o `config.json` via `fetch`, execute com um servidor local:

```powershell
npx serve .
```

Depois acesse `http://localhost:3000` (Cardápio) ou `http://localhost:3000/demo-agendamento/` (Agendamento).

---

## 🛠️ Como Gerar um Cliente Novo (Automático)

Rode o gerador interativo na raiz do projeto:

```powershell
node scripts/new-client.mjs
```

Ele cria uma pasta personalizada em `clients/<nome-da-loja>/` pronta para publicar.

---

## 📊 Como Conectar ao Google Sheets

Para que o cliente gerencie os itens sem precisar editar código:

1. Crie uma planilha no Google Sheets com as colunas abaixo na **linha 1**:

   | `id` | `category` | `name` | `description` | `price` | `badge` | `image` | `emoji` | `available` |
   | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
   | `x-bacon` | `Hambúrgueres` | `X-Bacon` | `Pão brioche e bacon` | `28.90` | `Mais pedido` | `https://...` | `🍔` | `sim` |

2. Vá em **Arquivo → Compartilhar → Publicar na Web**, selecione a aba e escolha **Valores separados por vírgula (.csv)**.
3. Cole o link gerado no campo `store.sheetCsvUrl` do `config.json`.
   - Para pausar um item sem apagar da planilha, altere `available` para `nao`.

---

## 💬 Roteiro de Abordagem (Prospecção R\$ 0)

> "Oi [Nome]! Tudo bem? Vi o perfil de vocês e montei um modelo de cardápio digital **sem taxa por pedido** que já manda o pedido organizado direto pro WhatsApp de vocês. Posso te mandar o link pra você testar no celular?"

- **Sugestão inicial:** **R\$ 150 a R\$ 250** pela configuração e publicação (ou **R\$ 49/mês** para manutenção e atualizações).
