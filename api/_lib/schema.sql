-- Cadastro de usuários Voe Mais (Neon Postgres)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  matricula TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  senha_hash TEXT NOT NULL DEFAULT '',
  nome TEXT NOT NULL,
  sobrenome TEXT NOT NULL,
  telefone TEXT NOT NULL DEFAULT '',
  cpf TEXT NOT NULL DEFAULT '',
  data_nascimento TEXT NOT NULL DEFAULT '',
  genero TEXT NOT NULL DEFAULT '',
  endereco JSONB NOT NULL DEFAULT '{}'::jsonb,
  tipo_sanguineo TEXT NOT NULL DEFAULT '',
  emergencia_contato TEXT NOT NULL DEFAULT '',
  emergencia_telefone TEXT NOT NULL DEFAULT '',
  data_cadastro TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ultima_atualizacao TIMESTAMPTZ,
  plano TEXT NOT NULL DEFAULT 'basico',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'inactive')),
  termos_aceitos BOOLEAN NOT NULL DEFAULT FALSE,
  google_sub TEXT
);

CREATE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email));

CREATE TABLE IF NOT EXISTS contact_messages (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  user_id TEXT REFERENCES users (id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS contact_messages_created_idx ON contact_messages (created_at DESC);

CREATE TABLE IF NOT EXISTS reservations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('flight', 'hotel')),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'pending')),
  reference_code TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  amount_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'BRL',
  search_params JSONB NOT NULL DEFAULT '{}'::jsonb,
  item_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  travel_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS reservations_user_created_idx ON reservations (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS password_reset_tokens_user_idx ON password_reset_tokens (user_id);