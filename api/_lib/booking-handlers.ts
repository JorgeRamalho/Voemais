import type { IncomingMessage, ServerResponse } from 'node:http'
import { corsPreflight, jsonError, readJsonBody, sendJson } from './http.js'
import { searchFlights, searchHotels } from './booking.js'
import { saveContactMessage } from './contact-repository.js'
import { bearerToken, verifySession } from './session.js'
import { findUserById } from './user-repository.js'

export async function handleBookingRoute(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<boolean> {
  const bookingPaths = ['/api/flights/search', '/api/hotels/search', '/api/contact']
  if (!bookingPaths.includes(pathname)) return false
  if (corsPreflight(req, res)) return true
  if (req.method !== 'POST') {
    jsonError(res, 405, 'Método não permitido')
    return true
  }

  try {
    const body = await readJsonBody(req)

    if (pathname === '/api/flights/search') {
      const origem = typeof body.origem === 'string' ? body.origem : ''
      const destino = typeof body.destino === 'string' ? body.destino : ''
      const dataIda = typeof body.dataIda === 'string' ? body.dataIda : ''
      if (!origem || !destino || !dataIda) {
        jsonError(res, 400, 'Origem, destino e data de ida são obrigatórios', 'INVALID_BODY')
        return true
      }
      const results = searchFlights({
        origem,
        destino,
        dataIda,
        dataVolta: typeof body.dataVolta === 'string' ? body.dataVolta : undefined,
        passageiros: typeof body.passageiros === 'string' ? body.passageiros : undefined,
        classe: typeof body.classe === 'string' ? body.classe : undefined,
      })
      sendJson(res, 200, { results, total: results.length })
      return true
    }

    if (pathname === '/api/hotels/search') {
      const destino = typeof body.destino === 'string' ? body.destino : ''
      const checkin = typeof body.checkin === 'string' ? body.checkin : ''
      const checkout = typeof body.checkout === 'string' ? body.checkout : ''
      if (!destino || !checkin || !checkout) {
        jsonError(res, 400, 'Destino, check-in e check-out são obrigatórios', 'INVALID_BODY')
        return true
      }
      const results = searchHotels({ destino })
      sendJson(res, 200, { results, total: results.length })
      return true
    }

    if (pathname === '/api/contact') {
      const nome = typeof body.nome === 'string' ? body.nome.trim() : ''
      const email = typeof body.email === 'string' ? body.email.trim() : ''
      const mensagem = typeof body.mensagem === 'string' ? body.mensagem.trim() : ''
      if (!nome || !email || !mensagem) {
        jsonError(res, 400, 'Preencha todos os campos obrigatórios', 'INVALID_BODY')
        return true
      }
      let userId: string | null = null
      const token = bearerToken(req.headers.authorization)
      if (token) {
        const payload = verifySession(token)
        if (payload) {
          const user = await findUserById(payload.sub)
          userId = user?.id ?? null
        }
      }
      const saved = await saveContactMessage({ nome, email, mensagem, userId })
      sendJson(res, 201, { ok: true, id: saved.id })
      return true
    }

    return false
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro interno'
    jsonError(res, 500, message, 'SERVER_ERROR')
    return true
  }
}