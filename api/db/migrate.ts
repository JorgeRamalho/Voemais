import type { VercelRequest, VercelResponse } from '@vercel/node'
import { hasDatabaseUrl, runMigrations } from '../_lib/db.js'
import { jsonError, sendJson } from '../_lib/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    jsonError(res, 405, 'Método não permitido')
    return
  }

  if (!hasDatabaseUrl()) {
    jsonError(res, 503, 'DATABASE_URL não configurada')
    return
  }

  const secret = process.env.MIGRATE_SECRET?.trim()
  const authHeader = req.headers.authorization
  const provided =
    authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : ''

  if (secret && provided !== secret) {
    jsonError(res, 401, 'Não autorizado')
    return
  }

  try {
    await runMigrations()
    sendJson(res, 200, { ok: true, message: 'Schema aplicado com sucesso' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha na migração'
    jsonError(res, 500, message)
  }
}