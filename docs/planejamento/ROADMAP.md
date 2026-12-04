# Roadmap — Voe Mais

Plano de melhorias priorizadas com base na auditoria completa (07/08/2026).

---

## Sprint 1 — Correções Críticas (1-2 dias)

### Infraestrutura
- [ ] Adicionar `vercel.json` ou `_redirects` para fallback SPA (`/* → /index.html`)
- [ ] Adicionar `assets/` ao `.gitignore` (artefatos de build)
- [ ] Corrigir path do favicon: `/images/favicon.svg` em vez de `public/images/favicon.svg`
- [ ] Resolver warning Vite sobre dynamic import em `assets/main.js`

### Acessibilidade
- [ ] Associar `id` + `htmlFor` em todos os inputs (11 campos)
- [ ] Definir `type="button"` em tabs do search box e botões do carrossel
- [ ] Adicionar `aria-hidden="true"` em emojis decorativos

### Design
- [ ] Unificar paleta: Logo.tsx, Footer.tsx, index.html theme-color → `#00214D`
- [ ] Corrigir H1: adicionar espaço entre spans ("Voe **Mais** Alto")

---

## Sprint 2 — SEO e Conteúdo (2-3 dias)

### SEO
- [ ] Meta tags Open Graph (title, description, image, url)
- [ ] Twitter Cards (summary_large_image)
- [ ] JSON-LD Schema.org (Organization + WebSite)
- [ ] `robots.txt` e `sitemap.xml`
- [ ] `link rel="canonical"`

### Conteúdo
- [ ] Criar seção `#planos` na Home (3 tiers: Básico, Premium, Executivo)
- [ ] Criar seção `#contato` com formulário ou informações
- [ ] Criar páginas legais: Termos, Privacidade, LGPD, Cookies
- [ ] Substituir links `#` das redes sociais por URLs reais ou remover

---

## Sprint 3 — UX e Funcionalidade (3-5 dias)

### Autenticação
- [ ] Implementar proteção de rotas (`/dashboard` requer login)
- [ ] Validação de formulários (email, senha mínima, CPF)
- [ ] Feedback de erro em campos inválidos
- [ ] Validação de datas (não permitir datas passadas)

### UX
- [ ] Aumentar touch targets do header/footer para 44×44px mínimo
- [ ] Adicionar `skip to content` link
- [ ] Loading states consistentes em todas as páginas
- [ ] Toast/notificações para ações (cadastro, busca)

---

## Sprint 4 — Arquitetura (5-7 dias)

### Código
- [ ] Extrair estilos inline de componentes para classes CSS
- [ ] Criar `src/styles/` e modularizar `style.css`
- [ ] Reutilizar `Logo.tsx` no Footer (remover SVG duplicado)
- [ ] Criar hooks customizados (`useForm`, `useAuth`)
- [ ] Mover dados mock para `src/data/` ou `src/mocks/`

### Backend
- [ ] Definir API REST ou GraphQL
- [ ] Integrar autenticação (JWT ou session)
- [ ] Conectar formulários a endpoints reais
- [ ] Integrar busca de voos com API externa (Amadeus, etc.)

---

## Sprint 5 — Qualidade e Deploy (3-5 dias)

### Testes
- [ ] Configurar Playwright para testes E2E automatizados
- [ ] Testes de rotas, formulários e responsividade
- [ ] CI/CD com GitHub Actions (lint + build + test)

### Performance
- [ ] Lazy load imagens do carrossel
- [ ] Self-host Google Fonts
- [ ] Otimizar bundle (code splitting por rota)
- [ ] Lighthouse score > 90 em todas as categorias

### Deploy
- [ ] Configurar deploy na Vercel ou Netlify
- [ ] Domínio customizado
- [ ] SSL e headers de segurança
- [ ] Monitoramento (analytics, error tracking)

---

## Backlog Futuro

- [ ] Modo escuro (dark mode)
- [ ] Internacionalização (i18n — EN/ES)
- [ ] PWA (service worker, offline)
- [ ] Notificações push
- [ ] Chat de suporte integrado
- [ ] Sistema de milhas real
- [ ] App mobile (React Native)

---

## Métricas de Sucesso

| Métrica | Atual | Meta Sprint 5 |
|---------|-------|---------------|
| Lighthouse Performance | ~85 | > 90 |
| Lighthouse Accessibility | ~70 | > 90 |
| Lighthouse SEO | ~50 | > 85 |
| Lighthouse Best Practices | ~80 | > 90 |
| Rotas funcionais (deploy) | 1/5 | 5/5 |
| Inputs com label associado | 0/11 | 11/11 |
| Cores unificadas | 3 paletas | 1 paleta |
| Cobertura de testes E2E | 0% | > 80% rotas |
