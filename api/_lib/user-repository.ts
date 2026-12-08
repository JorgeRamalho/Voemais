import type { Endereco, GoogleSignupBody, ProfileEditBody, RegisterBody, StoredUserRow } from './types.js'
import { normalizeEmail, rowToUser } from './user-mapper.js'
import { hashPassword, verifyPassword } from './password.js'
import { matriculaFromGoogle, nextMatricula } from './matricula.js'
import { hasDatabaseUrl, getSql } from './db.js'

export type AuthResult = {
  user: ReturnType<typeof rowToUser>
  token: string
}

type MemoryAccount = StoredUserRow

const memoryAccounts = new Map<string, MemoryAccount>()

function emptyEndereco(): Endereco {
  return { cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '' }
}

function registerToRow(data: RegisterBody, existing?: StoredUserRow): Omit<StoredUserRow, 'data_cadastro'> & {
  data_cadastro?: Date | string
} {
  const email = normalizeEmail(data.email)
  const matricula = existing?.matricula ?? nextMatricula('VM')
  const id = existing?.id ?? matricula
  return {
    id,
    matricula,
    email,
    senha_hash: existing?.senha_hash ?? '',
    nome: data.nome.trim(),
    sobrenome: data.sobrenome.trim(),
    telefone: data.telefone.trim(),
    cpf: data.cpf.trim(),
    data_nascimento: data.dataNascimento.trim(),
    genero: data.genero,
    endereco: {
      cep: data.cep.trim(),
      logradouro: data.logradouro.trim(),
      numero: data.numero.trim(),
      complemento: data.complemento.trim(),
      bairro: data.bairro.trim(),
      cidade: data.cidade.trim(),
      estado: data.estado,
    },
    tipo_sanguineo: data.tipoSanguineo.trim(),
    emergencia_contato: data.emergenciaContato.trim(),
    emergencia_telefone: data.emergenciaTelefone.trim(),
    data_cadastro: existing?.data_cadastro ?? new Date().toISOString(),
    ultima_atualizacao: new Date().toISOString(),
    plano: data.plano,
    status: 'active',
    termos_aceitos: data.termos,
    google_sub: existing?.google_sub ?? null,
  }
}

function hydrateRow(row: StoredUserRow): StoredUserRow {
  if (row && typeof row.endereco === 'string') {
    try {
      row.endereco = JSON.parse(row.endereco) as Endereco
    } catch {
      row.endereco = emptyEndereco()
    }
  }
  return row
}

async function findByEmailPg(email: string): Promise<StoredUserRow | null> {
  const sql = getSql()
  const rows = (await sql`
    SELECT * FROM users WHERE LOWER(email) = ${normalizeEmail(email)} LIMIT 1
  `) as StoredUserRow[]
  const row = rows[0]
  return row ? hydrateRow(row) : null
}

async function findByIdPg(id: string): Promise<StoredUserRow | null> {
  const sql = getSql()
  const rows = (await sql`SELECT * FROM users WHERE id = ${id} LIMIT 1`) as StoredUserRow[]
  const row = rows[0]
  return row ? hydrateRow(row) : null
}

async function upsertPg(row: StoredUserRow): Promise<StoredUserRow> {
  const sql = getSql()
  await sql`
    INSERT INTO users (
      id, matricula, email, senha_hash, nome, sobrenome, telefone, cpf,
      data_nascimento, genero, endereco, tipo_sanguineo, emergencia_contato,
      emergencia_telefone, data_cadastro, ultima_atualizacao, plano, status,
      termos_aceitos, google_sub
    ) VALUES (
      ${row.id}, ${row.matricula}, ${normalizeEmail(row.email)}, ${row.senha_hash},
      ${row.nome}, ${row.sobrenome}, ${row.telefone}, ${row.cpf},
      ${row.data_nascimento}, ${row.genero}, ${JSON.stringify(row.endereco)}::jsonb,
      ${row.tipo_sanguineo}, ${row.emergencia_contato}, ${row.emergencia_telefone},
      ${row.data_cadastro instanceof Date ? row.data_cadastro.toISOString() : row.data_cadastro},
      ${row.ultima_atualizacao instanceof Date ? row.ultima_atualizacao.toISOString() : row.ultima_atualizacao},
      ${row.plano}, ${row.status}, ${row.termos_aceitos}, ${row.google_sub}
    )
    ON CONFLICT (email) DO UPDATE SET
      senha_hash = EXCLUDED.senha_hash,
      nome = EXCLUDED.nome,
      sobrenome = EXCLUDED.sobrenome,
      telefone = EXCLUDED.telefone,
      cpf = EXCLUDED.cpf,
      data_nascimento = EXCLUDED.data_nascimento,
      genero = EXCLUDED.genero,
      endereco = EXCLUDED.endereco,
      tipo_sanguineo = EXCLUDED.tipo_sanguineo,
      emergencia_contato = EXCLUDED.emergencia_contato,
      emergencia_telefone = EXCLUDED.emergencia_telefone,
      ultima_atualizacao = EXCLUDED.ultima_atualizacao,
      plano = EXCLUDED.plano,
      status = EXCLUDED.status,
      termos_aceitos = EXCLUDED.termos_aceitos
  `
  const saved = await findByEmailPg(row.email)
  if (!saved) throw new Error('Falha ao persistir usuário')
  return saved
}

function findByEmailMemory(email: string): StoredUserRow | null {
  return memoryAccounts.get(normalizeEmail(email)) ?? null
}

function upsertMemory(row: StoredUserRow): StoredUserRow {
  memoryAccounts.set(normalizeEmail(row.email), { ...row, email: normalizeEmail(row.email) })
  return memoryAccounts.get(normalizeEmail(row.email))!
}

export async function findUserByEmail(email: string): Promise<StoredUserRow | null> {
  if (hasDatabaseUrl()) return findByEmailPg(email)
  return findByEmailMemory(email)
}

export async function findUserById(id: string): Promise<StoredUserRow | null> {
  if (hasDatabaseUrl()) return findByIdPg(id)
  for (const row of memoryAccounts.values()) {
    if (row.id === id) return row
  }
  return null
}

export async function registerUser(data: RegisterBody): Promise<StoredUserRow> {
  const existing = await findUserByEmail(data.email)
  const base = registerToRow(data, existing ?? undefined)
  base.senha_hash = await hashPassword(data.senha)
  const row = base as StoredUserRow
  if (hasDatabaseUrl()) return upsertPg(row)
  return upsertMemory(row)
}

export async function loginUser(email: string, senha: string): Promise<StoredUserRow> {
  const account = await findUserByEmail(email)
  if (!account || !(await verifyPassword(senha, account.senha_hash))) {
    throw new Error('Credenciais inválidas')
  }
  return account
}

export async function registerGoogleUser(profile: GoogleSignupBody): Promise<StoredUserRow> {
  if (!profile.email) throw new Error('Conta Google sem e-mail')
  const existing = await findUserByEmail(profile.email)
  if (existing) return existing

  const matricula = matriculaFromGoogle(profile.sub || profile.email)
  const row: StoredUserRow = {
    id: matricula,
    matricula,
    email: normalizeEmail(profile.email),
    senha_hash: '',
    nome: (profile.nome || profile.email.split('@')[0]).trim(),
    sobrenome: profile.sobrenome.trim(),
    telefone: '',
    cpf: '',
    data_nascimento: '',
    genero: '',
    endereco: emptyEndereco(),
    tipo_sanguineo: '',
    emergencia_contato: '',
    emergencia_telefone: '',
    data_cadastro: new Date().toISOString(),
    ultima_atualizacao: null,
    plano: 'basico',
    status: 'pending',
    termos_aceitos: false,
    google_sub: profile.sub || null,
  }
  if (hasDatabaseUrl()) return upsertPg(row)
  return upsertMemory(row)
}

export async function updateUserProfile(
  userId: string,
  payload: ProfileEditBody,
): Promise<StoredUserRow> {
  const account = await findUserById(userId)
  if (!account) throw new Error('Conta não encontrada')
  const next: StoredUserRow = {
    ...account,
    telefone: payload.telefone.trim(),
    endereco: {
      cep: payload.endereco.cep.trim(),
      logradouro: payload.endereco.logradouro.trim(),
      numero: payload.endereco.numero.trim(),
      complemento: payload.endereco.complemento.trim(),
      bairro: payload.endereco.bairro.trim(),
      cidade: payload.endereco.cidade.trim(),
      estado: payload.endereco.estado,
    },
    plano: payload.plano,
    ultima_atualizacao: new Date().toISOString(),
  }
  if (hasDatabaseUrl()) return upsertPg(next)
  return upsertMemory(next)
}

export function toPublicUser(row: StoredUserRow) {
  return rowToUser(row)
}

async function deleteUserPg(id: string): Promise<boolean> {
  const sql = getSql()
  const rows = (await sql`DELETE FROM users WHERE id = ${id} RETURNING id`) as { id: string }[]
  return rows.length > 0
}

function deleteUserMemory(id: string): boolean {
  for (const [email, row] of memoryAccounts.entries()) {
    if (row.id === id) {
      memoryAccounts.delete(email)
      return true
    }
  }
  return false
}

export async function updateUserPassword(userId: string, newPassword: string): Promise<void> {
  const account = await findUserById(userId)
  if (!account) throw new Error('Conta não encontrada')
  const senha_hash = await hashPassword(newPassword)
  const next: StoredUserRow = {
    ...account,
    senha_hash,
    ultima_atualizacao: new Date().toISOString(),
  }
  if (hasDatabaseUrl()) {
    await upsertPg(next)
    return
  }
  upsertMemory(next)
}

export async function deleteUserById(id: string): Promise<void> {
  const ok = hasDatabaseUrl() ? await deleteUserPg(id) : deleteUserMemory(id)
  if (!ok) throw new Error('Conta não encontrada')
}