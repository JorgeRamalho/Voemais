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

Fluxo de código já está em produção (`/api/auth/forgot-password` + `/redefinir-senha`). Falta configurar `RESEND_API_KEY` em Production (e Preview, se quiser).

**Opção A — gratuita (recomendada para começar):**

1. Crie/controle em [resend.com](https://resend.com) → **API Keys** → nova chave.
2. No projeto Vercel `voemais`: Settings → Environment Variables:
   - `RESEND_API_KEY` = chave (Production + Preview, Sensitive)
   - `EMAIL_FROM` = `Voe Mais <onboarding@resend.dev>` (teste) ou `Voe Mais <contato@voemais.com.br>` após verificar o domínio no Resend
3. Redeploy (push em `main` ou Deploy na Vercel).
4. Teste em `/login` → “Esqueceu a senha?” (com `onboarding@resend.dev`, o destinatário precisa ser o e-mail da conta Resend).

**Opção B — integração Vercel Marketplace (plano pago Resend):**

Checkout: [Resend via Vercel](https://vercel.com/jorge-r-barbosa-s-projects/~/integrations/checkout/resend?projectSlug=voemais) com `domain=voemais.com.br`, `region=sa-east-1`. Ou CLI:

`npx vercel install resend --name voemais-email -e production -e preview --meta domain=voemais.com.br --meta region=sa-east-1`

`APP_URL` em produção: `https://voemais.vercel.app`.

### SPA e API

O `vercel.json` usa rewrite para a SPA **sem** capturar `/api/*` (`(?!api/)`), para as Serverless Functions responderem em vez do `index.html`.

## Próximas frentes sugeridas

1. Finalizar Resend (passos acima).
2. Painel admin / exportação LGPD.
3. Sincronizar domínio `voemais.com.br` com o projeto Vercel, se desejado.

## Contatos de referência no site

- E-mail público: `contato@voemais.com.br`
- DPO (texto legal): `privacidade@voemais.com.br`