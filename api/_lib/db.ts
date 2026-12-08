import { neon } from '@neondatabase/serverless'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

let _sql: ReturnType<typeof neon> | null = null

export function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim())
}

export function getSql() {
  if (!hasDatabaseUrl()) {
    throw new Error('DATABASE_URL não configurada')
  }
  if (!_sql) {
    _sql = neon(process.env.DATABASE_URL!.trim())
  }
  return _sql
}

export async function runMigrations(): Promise<void> {
  const sql = getSql()
  const here = dirname(fileURLToPath(import.meta.url))
  const schema = readFileSync(join(here, 'schema.sql'), 'utf8')
  const statements = schema
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
  for (const statement of statements) {
    await sql.query(statement)
  }
}