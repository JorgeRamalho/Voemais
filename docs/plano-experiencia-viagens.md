# Plano — experiência profissional (referência mercado BR)

Objetivo: posicionar o Voe Mais como portal de viagens (padrão Decolar/GOL/LATAM/Azul), mantendo identidade própria, LGPD e fluxos de conta/cadastro já existentes.

## Princípios

- **Referência de UX**, não cópia de marca, layout pixel-perfect, textos ou código de terceiros.
- **Busca primeiro** na Home; cadastro/planos como suporte à jornada.
- **Entrega incremental** por fases, com testes E2E e build estáveis a cada fase.

## Fase 1 — Home e navegação (em execução)

| Item | Entrega |
|------|---------|
| Header | Barra utilitária (telefone/ajuda), produtos no menu, atalho “Minhas reservas” |
| Busca | Título H1 acima do card, card ampliado, troca origem ↔ destino |
| Conteúdo | Ofertas por destino, barra de confiança (pagamento, suporte, app) |
| Copy | Aba “Carros” (em vez de “Rent”), textos orientados a reserva |
| Performance | `React.lazy` nas páginas, fallback de carregamento leve |

## Fase 2 — Resultados e filtros

- Página `/reservas`: ordenação (menor preço, duração, horário).
- Filtros laterais: escalas, faixa de preço, companhia; hotéis por estrelas.
- Estado na URL (`tipo`, filtros) para compartilhar busca.
- Skeleton/loading durante `bookingService`.

## Fase 3 — Componentização da busca

- Extrair formulários da Home/Booking para `SearchWidget` reutilizável.
- Sincronizar query `?tipo=` entre Home e Reservas.
- Validação e payloads unificados.

## Fase 4 — Confiança e conversão

- Selos de pagamento (PIX, cartão), FAQ na Home reduzida.
- Banners promocionais editáveis (`data/` ou CMS futuro).
- Métricas Web Vitals (LCP da busca, CLS do header).

## Fase 5 — Integrações

- API real de voos/hotéis (substituir mock `/api/*`).
- “Minhas viagens” ligado ao dashboard autenticado.
- Opcional: pacotes combinados (novo `SearchMode`).

## Critérios de aceite por fase

1. `npm run build` sem erro.
2. `npm run test:e2e` (smoke local) passando.
3. Home: busca visível sem scroll em desktop ≥1280px.
4. Acessibilidade: H1 único, skip link, tabs com `role="tablist"`.

## Mapa de referência (varredura)

Sites monitorados em `e2e/external-travel-sites.spec.ts`: Decolar, GOL, Azul, LATAM — padrões comuns: abas de produto, origem/destino, ida/volta, CTA “Buscar”, ofertas e footer denso.