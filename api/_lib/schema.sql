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