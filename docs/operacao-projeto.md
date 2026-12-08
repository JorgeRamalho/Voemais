# Operação do projeto Voe Mais

Este documento registra o estado operacional e próximos passos técnicos do portal.

## Ambiente de produção

- **URL:** https://voemais.vercel.app
- **Hospedagem:** Vercel (projeto `voemais`)
- **Banco:** Neon Postgres (`voemais-db`) — variável `DATABASE_URL` em Production/Preview
- **Sessão:** `AUTH_SECRET` na Vercel
- **Migração:** tabela `users` já aplicada; script `npm run db:migrate` ou `POST /api/db/migrate`

## Repositório

- GitHub: `JorgeRamalho/Voemais`, branch `main`
- Deploy manual via CLI: `npx vercel deploy --prod` (quando necessário antes do push)
- Deploy automático: push em `main` após sincronizar o remoto

## Fluxos principais

| Fluxo | Onde |
|-------|------|
| Cadastro / login | Frontend → `/api/auth/*` → Neon |
| Google OAuth | `GOOGLE_CLIENT_ID` + `/api/runtime-config` |
| Painel | `/dashboard` após sessão válida |

## Backend ativo

- Busca de voos e hotéis: `/api/flights/search`, `/api/hotels/search`
- Contato: `/api/contact` → tabela `contact_messages`
- Exclusão de conta (testes): painel `/dashboard` → zona no rodapé; API `DELETE /api/auth/account`

## Próximas frentes sugeridas

1. Recuperação de senha por e-mail (integração messaging na Vercel).
2. Reservas confirmadas e histórico no banco (além da busca).
3. Painel admin / exportação LGPD.
4. Sincronizar domínio `voemais.com.br` com o projeto Vercel, se desejado.

## Contatos de referência no site

- E-mail público: `contato@voemais.com.br`
- DPO (texto legal): `privacidade@voemais.com.br`