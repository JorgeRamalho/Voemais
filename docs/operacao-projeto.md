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

- **API única** (`api/[...path].ts`) por limite do plano Hobby (12 functions).
- Busca de voos e hotéis: `/api/flights/search`, `/api/hotels/search`
- **Reservas:** `POST/GET /api/reservations` → tabela `reservations` (exige login ao reservar em `/reservas`)
- Contato: `/api/contact` → tabela `contact_messages`
- **Senha:** `POST /api/auth/forgot-password` + página `/redefinir-senha?token=…`
- Exclusão de conta (testes): painel `/dashboard` → zona no rodapé; API `DELETE /api/auth/account`

### E-mail (Resend)

Fluxo de código já está em produção (`/api/auth/forgot-password` + `/redefinir-senha`). Falta só o provedor:

1. Abra e aceite os termos: [Aceitar Resend no Marketplace](https://vercel.com/jorge-r-barbosa-s-projects/~/integrations/accept-terms/resend?source=cli)
2. No projeto, instale: `npx vercel install resend --name voemais-email -e production -e preview`
3. Confirme variáveis: `RESEND_API_KEY` (criada pela integração ou em [resend.com](https://resend.com)), `EMAIL_FROM` (ex.: `Voe Mais <contato@voemais.com.br>` com domínio verificado), `APP_URL` = `https://voemais.vercel.app`
4. Teste em `/login` → “Esqueceu a senha?” com um e-mail já cadastrado.

**Sandbox Resend:** com `onboarding@resend.dev` só envia para o e-mail da conta Resend.

### SPA e API

O `vercel.json` usa rewrite para a SPA **sem** capturar `/api/*` (`(?!api/)`), para as Serverless Functions responderem em vez do `index.html`.

## Próximas frentes sugeridas

1. Finalizar Resend (passos acima).
2. Painel admin / exportação LGPD.
3. Sincronizar domínio `voemais.com.br` com o projeto Vercel, se desejado.

## Contatos de referência no site

- E-mail público: `contato@voemais.com.br`
- DPO (texto legal): `privacidade@voemais.com.br`