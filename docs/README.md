# Documentação — Projeto Voe Mais

Portal web de aviação desenvolvido com **React 19**, **TypeScript** e **Vite 8**.

## Índice

| Documento | Descrição |
|-----------|-----------|
| [Auditoria Completa](./auditoria/AUDITORIA-COMPLETA.md) | Relatório técnico, SEO, UX/UI e recomendações |
| [Relatório Playwright](./auditoria/PLAYWRIGHT-RELATORIO.md) | Varredura automatizada do site em execução |
| [Guia do Projeto](./PROJETO.md) | README operacional (stack, comandos, deploy) |
| [Estrutura do Projeto](./arquitetura/ESTRUTURA-PROJETO.md) | Organização de pastas e arquivos na raiz |
| [Mapeamento do Ecossistema](./arquitetura/MAPEAMENTO-ECOSSISTEMA.md) | Pastas externas à raiz do projeto |
| [Design System](./design/DESIGN-SYSTEM.md) | Tokens, tipografia, cores e componentes |
| [Roadmap](./planejamento/ROADMAP.md) | Plano de melhorias priorizadas |

## Início Rápido

```bash
npm install
npm run dev      # http://localhost:5173 (desenvolvimento com HMR)
npm run build    # Gera dist/ e copia assets para raiz
npm run preview  # Preview da build de produção
```

## Rotas da Aplicação

| Rota | Página | Descrição |
|------|--------|-----------|
| `/` | Home | Landing page com busca, carrossel e cadastro rápido |
| `/login` | Login | Autenticação de usuário |
| `/cadastro` | Cadastro | Formulário completo de matrícula |
| `/reservas` | Reservas | Busca e listagem de voos/hotéis |
| `/dashboard` | Painel | Área logada com perfil e movimentações |

## Stack Tecnológica

- **Frontend:** React 19.2 + TypeScript 6
- **Roteamento:** React Router DOM 7
- **Build:** Vite 8 + plugin React (Oxc)
- **Estilos:** CSS custom properties (design tokens em `css/style.css`)
- **Fontes:** Poppins (títulos) + Inter (corpo) via Google Fonts
