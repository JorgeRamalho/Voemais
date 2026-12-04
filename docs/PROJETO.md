# Voe Mais ✈️

Portal web de aviação — cadastro, reservas de voos/hotéis e gestão de viagens.

> **Sua jornagem começa aqui.**

Na raiz ficam `index.html`, `package.json` (workspace npm), deploy e `node_modules` (hoist). Toolchain em [`config/`](../config/).

## Stack

- React 19 + TypeScript 6
- Vite 8
- React Router DOM 7
- CSS Custom Properties (Design System)

## Início Rápido

```bash
# Na raiz do projeto (recomendado)
npm install
npm run dev      # → http://localhost:5173

npm run build
npm run preview
npm run lint
npm run test:e2e:install   # primeira vez: baixa o Chromium do Playwright
npm run test:e2e
```

Alternativa direta em `config/`: `cd config && npm install && npm run dev`

## Rotas

| Rota | Página |
|------|--------|
| `/` | Home — landing page |
| `/login` | Login |
| `/cadastro` | Cadastro completo |
| `/reservas` | Busca de voos e hotéis |
| `/dashboard` | Painel do usuário |

## Estrutura

```
index.html     → Entry HTML do Vite
package.json   → Atalhos que delegam para config/
src/           → Código React (componentes, páginas, tipos)
css/           → Estilos globais e design tokens
public/        → Assets estáticos (imagens, ícones)
docs/          → Documentação profissional
config/        → package.json, Vite, TypeScript, ESLint, deploy
scripts/       → Utilitários de build
```

## Documentação

Consulte o [índice da documentação](./README.md) para auditoria, arquitetura, design system e roadmap.

## Comandos (na raiz)

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento Vite |
| `npm run build` | Compila TypeScript + Vite build |
| `npm run preview` | Preview da build de produção |
| `npm run test:e2e` | Testes E2E com Playwright |
| `npm run lint` | Executa ESLint |

## Deploy

Netlify e Vercel detectam `netlify.toml` e `vercel.json` na **raiz**; o build usa `npm run build` (delega para `config/`).

---

Voe Mais © 2026 — Todos os direitos reservados