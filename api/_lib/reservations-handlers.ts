import type { IncomingMessage, ServerResponse } from 'node:http'
import { corsPreflight, jsonError, readJsonBody, sendJson } from './http.js'
import { bearerToken, verifySession } from './session.js'
import { findUserById } from './user-repository.js'
import { createReservation, listReservationsByUser } from './reservations-repository.js'

async function requireUser(req: IncomingMessage) {
  const token = bearerToken(req.headers.authorization)
  if (!token) return null
  const payload = verifySession(token)
  if (!payload) return null
  const row = await findUserById(payload.sub)
  if (!row) return null
  return row
}

export async function handleReservationsRoute(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<boolean> {
  if (pathname !== '/api/reservations') return false
  if (corsPreflight(req, res)) return true

  const user = await requireUser(req)
  if (!user) {
    jsonError(res, 401, 'Não autenticado', 'UNAUTHORIZED')
    return true
  }

  try {
    if (req.method === 'GET') {
      const items = await listReservationsByUser(user.id)
      sendJson(res, 200, { reservations: items, total: items.length })
      return true
    }

    if (req.method === 'POST') {
      const body = await readJsonBody(req)
      const kind = body.kind === 'hotel' ? 'hotel' : body.kind === 'flight' ? 'flight' : null
      const title = typeof body.title === 'string' ? body.title.trim() : ''
      const amountCents = typeof body.amountCents === 'number' ? body.amountCents : 0
      const itemSnapshot =
        body.itemSnapshot && typeof body.itemSnapshot === 'object' && !Array.isArray(body.itemSnapshot)
          ? (body.itemSnapshot as Record<string, unknown>)
          : null
      const searchParams =
        body.searchParams && typeof body.searchParams === 'object' && !Array.isArray(body.searchParams)
          ? (body.searchParams as Record<string, unknown>)
          : {}
      if (!kind || !title || !itemSnapshot) {
        jsonError(res, 400, 'Dados de reserva inválidos', 'INVALID_BODY')
        return true
      }
      const subtitle = typeof body.subtitle === 'string' ? body.subtitle : ''
      const travelDate = typeof body.travelDate === 'string' ? body.travelDate : null
      const created = await createReservation({
        userId: user.id,
        kind,
        title,
        subtitle,
        amountCents: Math.max(0, Math.round(amountCents)),
        searchParams,
        itemSnapshot,
        travelDate,
      })
      sendJson(res, 201, { reservation: created })
      return true
    }

    jsonError(res, 405, 'Método não permitido')
    return true
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro interno'
    jsonError(res, 500, message, 'SERVER_ERROR')
    return true
  }
}