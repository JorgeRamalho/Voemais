# Banco de dados — cadastro de usuários

Os dados de cadastro (login, registro, painel e Google) são persistidos em **PostgreSQL (Neon)** via rotas em `/api/auth/*` nas **Vercel Functions**.

## O que é armazenado

- Identificação: `id`, `matricula`, `e-mail`
- Dados pessoais e endereço (JSON)
- Plano, status, termos aceitos
- Senha **apenas como hash** (`bcrypt`), nunca em texto puro

## Produção (voemais.vercel.app)

1. No projeto Vercel, instale a integração **Neon**:
   ```bash
   npx vercel@latest link
   npx vercel@latest install neon --name voemais-db -e production -e preview
   ```
2. Defina um segredo de sessão (obrigatório em produção):
   - Variável: `AUTH_SECRET` — string longa e aleatória
   - Ambientes: Production e Preview
3. (Opcional) Migração protegida:
   - Variável: `MIGRATE_SECRET`
4. Aplique o schema:
   ```bash
   npx vercel@latest env pull .env.local --yes
   # No PowerShell, carregue DATABASE_URL do arquivo ou use:
   npm run db:migrate
   ```
   Ou em produção, uma vez:
   ```http
   POST https://voemais.vercel.app/api/db/migrate
   Authorization: Bearer <MIGRATE_SECRET>
   ```
5. Faça deploy (`git push` ou `npx vercel@latest deploy --prod`).

## Desenvolvimento local

- **Sem `DATABASE_URL`**: o Vite usa armazenamento em memória no servidor de desenvolvimento (testes E2E e cadastros locais).
- **Com `DATABASE_URL`**: os mesmos handlers usam o Neon; rode `npm run db:migrate` antes do primeiro cadastro.

## Rotas da API

| Método | Rota | Uso |
|--------|------|-----|
| POST | `/api/auth/register` | Novo cadastro |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/google` | Conta Google |
| GET | `/api/auth/me` | Validar sessão |
| PUT | `/api/auth/profile` | Atualizar painel |
| DELETE | `/api/auth/account` | Excluir conta (sessão obrigatória) |
| POST | `/api/flights/search` | Busca de voos |
| POST | `/api/hotels/search` | Busca de hotéis |
| POST | `/api/contact` | Mensagem de contato (gravada no banco) |
| GET | `/api/reservations` | Listar reservas do usuário logado |
| POST | `/api/reservations` | Criar reserva (voo/hotel) |
| POST | `/api/auth/forgot-password` | Enviar link de redefinição por e-mail |
| POST | `/api/auth/reset-password` | Definir nova senha com token |
| POST | `/api/db/migrate` | Criar/atualizar tabelas do schema |