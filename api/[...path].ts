import type { VercelRequest, VercelResponse } from '@vercel/node'
import { handleAuthRoute } from './_lib/auth-handlers.js'
import { handleBookingRoute } from './_lib/booking-handlers.js'
import { handleReservationsRoute } from './_lib/reservations-handlers.js'
import { hasDatabaseUrl, runMigrations } from './_lib/db.js'
import { corsPreflight, jsonError, sendJson } from './_lib/http.js'

function googleClientIdFromEnv(): string {
  return process.env.GOOGLE_CLIENT_ID?.trim() || ''
}

function requestPathname(req: VercelRequest): string {
  const raw = req.url ?? '/'
  const path = raw.split('?')[0] ?? '/'
  if (path.startsWith('/api/')) return path
  const segments = req.query.path
  if (Array.isArray(segments)) return `/api/${segments.join('/')}`
  if (typeof segments === 'string' && segments) return `/api/${segments}`
  return path
}

async function handleMigrate(req: VercelRequest, res: VercelResponse): Promise<boolean> {
  const pathname = requestPathname(req)
  if (pathname !== '/api/db/migrate') return false
  if (corsPreflight(req, res)) return true
  if (req.method !== 'POST') {
    jsonError(res, 405, 'Método não permitido')
    return true
  }
  if (!hasDatabaseUrl()) {
    jsonError(res, 503, 'DATABASE_URL não configurada')
    return true
  }
  const secret = process.env.MIGRATE_SECRET?.trim()
  const authHeader = req.headers.authorization
  const provided =
    authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : ''
  if (secret && provided !== secret) {
    jsonError(res, 401, 'Não autorizado')
    return true
  }
  try {
    await runMigrations()
    sendJson(res, 200, { ok: true, message: 'Schema aplicado com sucesso' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha na migração'
    jsonError(res, 500, message)
  }
  return true
}

async function handleRuntimeConfig(req: VercelRequest, res: VercelResponse): Promise<boolean> {
  const pathname = requestPathname(req)
  if (pathname !== '/api/runtime-config') return false
  if (req.method !== 'GET') {
    jsonError(res, 405, 'Método não permitido')
    return true
  }
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
  sendJson(res, 200, { googleClientId: googleClientIdFromEnv() })
  return true
}

async function handleHealth(req: VercelRequest, res: VercelResponse): Promise<boolean> {
  const pathname = requestPathname(req)
  if (pathname !== '/api/health') return false
  if (req.method !== 'GET') {
    jsonError(res, 405, 'Método não permitido')
    return true
  }
  sendJson(res, 200, { status: 'ok', service: 'voemais-api' })
  return true
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const pathname = requestPathname(req)
  try {
    if (await handleRuntimeConfig(req, res)) return
    if (await handleHealth(req, res)) return
    if (await handleMigrate(req, res)) return
    if (await handleAuthRoute(req, res, pathname)) return
    if (await handleBookingRoute(req, res, pathname)) return
    if (await handleReservationsRoute(req, res, pathname)) return
    jsonError(res, 404, 'Rota não encontrada', 'NOT_FOUND')
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro interno'
    jsonError(res, 500, message, 'SERVER_ERROR')
  }
}