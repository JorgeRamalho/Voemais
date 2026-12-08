import { createHash, randomBytes } from 'node:crypto'
import { hasDatabaseUrl, getSql } from './db.js'
import { findUserByEmail, findUserById, updateUserPassword } from './user-repository.js'

const RESET_TTL_MS = 60 * 60 * 1000

type ResetRow = {
  id: string
  user_id: string
  token_hash: string
  expires_at: Date | string
  used_at: Date | string | null
}

const memoryTokens = new Map<string, ResetRow>()

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

function nextId(): string {
  return `rst-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function generateResetToken(): string {
  return randomBytes(32).toString('hex')
}

async function invalidateUserTokens(userId: string) {
  if (hasDatabaseUrl()) {
    const sql = getSql()
    await sql`
      UPDATE password_reset_tokens
      SET used_at = NOW()
      WHERE user_id = ${userId} AND used_at IS NULL
    `
    return
  }
  for (const [hash, row] of memoryTokens.entries()) {
    if (row.user_id === userId && row.used_at == null) {
      memoryTokens.set(hash, { ...row, used_at: new Date().toISOString() })
    }
  }
}

export async function createPasswordResetToken(email: string): Promise<{ token: string } | null> {
  const user = await findUserByEmail(email)
  if (!user || !user.senha_hash) return null
  const token = generateResetToken()
  const tokenHash = hashToken(token)
  await invalidateUserTokens(user.id)
  const expiresAt = new Date(Date.now() + RESET_TTL_MS).toISOString()
  const row: ResetRow = {
    id: nextId(),
    user_id: user.id,
    token_hash: tokenHash,
    expires_at: expiresAt,
    used_at: null,
  }
  if (hasDatabaseUrl()) {
    const sql = getSql()
    await sql`
      INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at)
      VALUES (${row.id}, ${row.user_id}, ${row.token_hash}, ${row.expires_at})
    `
  } else {
    memoryTokens.set(tokenHash, row)
  }
  return { token }
}

async function findValidTokenRow(token: string): Promise<ResetRow> {
  const tokenHash = hashToken(token)
  let row: ResetRow | null = null
  if (hasDatabaseUrl()) {
    const sql = getSql()
    const rows = (await sql`
      SELECT * FROM password_reset_tokens
      WHERE token_hash = ${tokenHash} AND used_at IS NULL
      LIMIT 1
    `) as ResetRow[]
    row = rows[0] ?? null
  } else {
    row = memoryTokens.get(tokenHash) ?? null
  }
  if (!row) throw new Error('Link inválido ou expirado')
  const expires = new Date(row.expires_at).getTime()
  if (Number.isNaN(expires) || expires < Date.now()) throw new Error('Link inválido ou expirado')
  return row
}

export async function consumePasswordResetToken(token: string, newPassword: string): Promise<void> {
  if (!newPassword || newPassword.length < 6) throw new Error('Senha deve ter no mínimo 6 caracteres')
  const row = await findValidTokenRow(token)
  const user = await findUserById(row.user_id)
  if (!user) throw new Error('Conta não encontrada')
  await updateUserPassword(row.user_id, newPassword)
  if (hasDatabaseUrl()) {
    const sql = getSql()
    await sql`UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ${row.id}`
    return
  }
  const tokenHash = hashToken(token)
  memoryTokens.set(tokenHash, { ...row, used_at: new Date().toISOString() })
}