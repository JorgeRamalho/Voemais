import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { neon } from '@neondatabase/serverless'

const databaseUrl = process.env.DATABASE_URL?.trim()
if (!databaseUrl) {
  console.error('Defina DATABASE_URL (ex.: vercel env pull e export DATABASE_URL=...)')
  process.exit(1)
}

const here = dirname(fileURLToPath(import.meta.url))
const schemaPath = join(here, '..', 'api', '_lib', 'schema.sql')
const schema = readFileSync(schemaPath, 'utf8')
const statements = schema
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean)

const sql = neon(databaseUrl)
for (const statement of statements) {
  await sql.query(statement)
}

console.log('Migração concluída: tabela users pronta.')