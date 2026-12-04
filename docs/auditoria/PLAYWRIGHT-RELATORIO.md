# Relatório Playwright — Varredura Automatizada

**Ferramenta:** Playwright MCP  
**Data:** 07/08/2026  
**URLs testadas:**
- `http://127.0.0.1:5500/` (live-server — build estática)
- `http://localhost:5173/` (Vite dev — desenvolvimento)

---

## Metodologia

1. Navegação automatizada em todas as rotas principais
2. Extração de metadados SEO via `page.evaluate()`
3. Teste de responsividade (375×812 mobile, 1920×1080 desktop)
4. Análise de touch targets e acessibilidade
5. Medição de performance (Navigation Timing API)
6. Captura de snapshot de acessibilidade (árvore ARIA)

---

## Resultados por Página

### Home (`/`)

| Verificação | Resultado |
|-------------|-----------|
| Título | ✅ "Voe Mais — Sua jornada começa aqui" |
| Lang | ✅ pt-BR |
| React montado | ✅ `#root` com 1 filho |
| Carrossel | ✅ 5 slides com aria-label |
| Formulário busca | ✅ 6 campos (voos) / 4 campos (hotéis) |
| Links totais | 28 |
| Links quebrados | 4 (redes sociais → `#`) |
| Fontes carregadas | Poppins, Inter |

**Elementos interativos detectados:**
- Header: Logo, 4 links nav, 2 CTAs (Entrar/Cadastrar)
- Carrossel: 2 botões nav + 5 dots
- Search box: 2 tabs + formulário + botão busca
- Hero: 2 CTAs + 3 stats
- Features: 6 cards
- CTA section: 1 botão
- Cadastro rápido: 5 inputs + submit
- Footer: 16 links

### Login (`/login`)

| Verificação | Resultado |
|-------------|-----------|
| live-server (5500) | ❌ HTTP 404 |
| Vite dev (5173) | ✅ Renderiza corretamente |
| Campos | E-mail, Senha, Lembrar-me |
| Links | Cadastre-se, Esqueceu senha, Termos |

### Reservas (`/reservas`)

| Verificação | Resultado |
|-------------|-----------|
| live-server (5500) | ❌ HTTP 404 |
| Vite dev (5173) | ✅ Renderiza com header/footer |
| Funcionalidade | Busca mock com 6 voos / 5 hotéis |

### Dashboard (`/dashboard`)

| Verificação | Resultado |
|-------------|-----------|
| live-server (5500) | ❌ HTTP 404 |
| Vite dev (5173) | ✅ Renderiza painel completo |
| Dados | Mock user "Carlos Silva" |
| Proteção de rota | ❌ Acessível sem login |

---

## Teste de Responsividade (375×812)

| Elemento | Comportamento |
|----------|---------------|
| Menu desktop | Oculto |
| Botão hamburger (☰) | Visível, 38×48px |
| Search box | Campos empilhados verticalmente |
| Hero stats | Empilhados |
| Features grid | 1 coluna |
| Footer | Colunas empilhadas |

**Screenshot capturado:** `audit-mobile-home.png` (full page)

---

## Métricas de Performance (Dashboard — localhost:5173)

```
DOM Content Loaded: 79ms
Load Event End:     79ms
Stylesheets:        2
Scripts:            3
Recursos externos:  11 (Google Fonts woff2)
Altura da página:   2985px
```

---

## Design Tokens Extraídos (Runtime)

```css
--color-primary:    #00214D
--color-secondary:  #0077FF
--color-accent:     #FF6B00
--font-primary:     'Poppins', 'Segoe UI', sans-serif
--font-secondary:   'Inter', 'Segoe UI', sans-serif
```

---

## Touch Targets Abaixo do Mínimo (44×44px)

**Total:** 21 elementos

| Elemento | Dimensões | Local |
|----------|-----------|-------|
| BUTTON (☰) | 38×48 | Header mobile |
| A (Entrar) | 119×32 | Header |
| A (Cadastrar) | 64×32 | Header |
| A (social F/I/L/Y) | 40×40 | Footer |
| A (nav links) | 335×30 | Footer mobile |

---

## Console e Warnings

### live-server (5500)
- 0 erros, 0 warnings na Home

### Vite dev (5173)
- ⚠️ Warning: dynamic import em `assets/main.js` não analisável
- ⚠️ Aviso: usar `/images/favicon.svg` em vez de `/public/images/favicon.svg`

---

## Conclusão da Varredura

A aplicação **funciona corretamente no Vite dev server** com todas as rotas SPA. O **live-server na porta 5500 serve apenas a Home** — qualquer rota direta retorna 404, o que é um bloqueador para deploy estático sem configuração adicional.

**Ação imediata recomendada:** Adicionar arquivo de rewrite para SPA ou usar `npm run preview` após build para testes de produção.
