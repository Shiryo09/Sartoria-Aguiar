# Sartoria Aguiar — Haute Alfaiataria & Bespoke Atelier (Est. 1928)

Website responsivo completo de alfaiataria clássica de alto padrão, desenvolvido com arquitetura limpa, tema dinâmico com suporte automático aos modos **Claro e Escuro do Navegador**, e tipografia tradicional europeia (*Savile Row & Milão*).

---

## 🌓 Tema Dinâmico (Claro / Escuro Automático)

O site adapta automaticamente sua paleta com base na configuração do navegador do usuário (`prefers-color-scheme`), invertendo preto e branco com elegância:

- **Modo Claro (Vintage Light Paper):**
  - Fundo em linho/papel italiano quente (`#FAF7F2`) e cartões brancos (`#FFFFFF`).
  - Textos, traços e botões em tinta carvão bespoke profunda (`#181614`).
  - Detalhes em ouro envelhecido (`#A47B36`).
- **Modo Escuro (Midnight Bespoke Lounge):**
  - Fundo em preto carvão profundo (`#0E0D0C`) e cartões em grafite bespoke (`#171513` / `#1F1D1A`).
  - Textos, traços e botões invertidos para linho/branco puro (`#FAF7F2` / `#FFFFFF`).
  - Detalhes em ouro radiante (`#C69E52`).
- **Controle Manual:** Botões de alternância no cabeçalho e na barra superior permitem testar instantaneamente os modos **Claro**, **Escuro** ou **Automático (Sistema)**.

---

## 📁 Estrutura de Arquivos e Pastas

```
Sartoria-Aguiar/
│
├── server.js                    # Servidor backend Node.js (arquivos estáticos + API de auth, pedidos e avaliações)
├── package.json                 # Scripts de inicialização (npm start / npm run dev)
├── data/                        # Banco JSON criado automaticamente ao iniciar o servidor (data/db.json)
│
├── src/
│   ├── index.html               # Estrutura HTML5 semântica e limpa
│   ├── style.css                # Folha de estilos: variáveis dinâmicas de tema, grid, animações e responsividade
│   └── app.js                   # Lógica interativa: integração com API, sacola, detalhes do produto e checkout
│
└── assets/
    ├── icons/                   # Ícones vetoriais de alfaiataria em formato SVG
    │   ├── bespoke-suit.svg     # Terno sob medida com lapela Milanesa
    │   ├── dress-shirt.svg      # Camisa social com colarinho cutaway
    │   ├── tailored-trousers.svg# Calça de alfaiataria Gurkha com pregas duplas
    │   └── monogram-a.svg       # Monograma Real Aguiar (Selo dourado)
    │
    └── images/                  # Imagens, mídias e diretrizes fotográficas
        ├── aguiar-crest.svg     # Brasão de armas com tesouras cruzadas de alfaiate
        └── README.md            # Guia de resoluções, proporções e estilo de fotos
```

---

## 🚀 Como Executar com o Servidor Backend

Pré-requisito: **Node.js 18+** instalado (nenhuma dependência externa precisa ser baixada com `npm install`).

1. No terminal, acesse a pasta do projeto:
   ```bash
   cd Sartoria-Aguiar
   ```
2. Inicie o servidor backend:
   ```bash
   npm start
   ```
   *(ou `node server.js`)*
3. Abra no navegador:
   - **http://127.0.0.1:3000**

O servidor serve o site completo (`src/` e `assets/`) e disponibiliza a API REST com persistência em `data/db.json`:
- `POST /api/auth/register` • `POST /api/auth/login` • `POST /api/auth/reset-password` • `POST /api/auth/logout` • `GET /api/auth/me`
- `GET /api/orders` • `POST /api/orders`
- `GET /api/reviews` • `POST /api/reviews`
- `GET /api/health`