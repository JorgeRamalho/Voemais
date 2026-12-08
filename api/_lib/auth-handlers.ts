import type { IncomingMessage, ServerResponse } from 'node:http'
import {
  deleteUserById,
  findUserById,
  loginUser,
  registerGoogleUser,
  registerUser,
  toPublicUser,
  updateUserProfile,
} from './user-repository.js'
import { bearerToken, signSession, verifySession } from './session.js'
import { corsPreflight, jsonError, readJsonBody, sendJson } from './http.js'
import type { GoogleSignupBody, LoginBody, ProfileEditBody, RegisterBody } from './types.js'
import { createPasswordResetToken, consumePasswordResetToken } from './password-reset-repository.js'
import { sendPasswordResetEmail } from './mail.js'
import { normalizeEmail } from './user-mapper.js'

function asRegisterBody(body: Record<string, unknown>): RegisterBody | null {
  const required = [
    'nome',
    'sobrenome',
    'email',
    'telefone',
    'cpf',
    'dataNascimento',
    'genero',
    'senha',
    'cep',
    'logradouro',
    'numero',
    'bairro',
    'cidade',
    'estado',
    'tipoSanguineo',
    'emergenciaContato',
    'emergenciaTelefone',
    'plano',
  ] as const
  for (const key of required) {
    if (typeof body[key] !== 'string') return null
  }
  if (typeof body.termos !== 'boolean') return null
  return {
    nome: body.nome as string,
    sobrenome: body.sobrenome as string,
    email: body.email as string,
    telefone: body.telefone as string,
    cpf: body.cpf as string,
    dataNascimento: body.dataNascimento as string,
    genero: body.genero as string,
    senha: body.senha as string,
    cep: body.cep as string,
    logradouro: body.logradouro as string,
    numero: body.numero as string,
    complemento: typeof body.complemento === 'string' ? body.complemento : '',
    bairro: body.bairro as string,
    cidade: body.cidade as string,
    estado: body.estado as string,
    tipoSanguineo: body.tipoSanguineo as string,
    emergenciaContato: body.emergenciaContato as string,
    emergenciaTelefone: body.emergenciaTelefone as string,
    plano: body.plano as string,
    termos: body.termos,
  }
}

async function requireUser(req: IncomingMessage) {
  const token = bearerToken(req.headers.authorization)
  if (!token) return null
  const payload = verifySession(token)
  if (!payload) return null
  const row = await findUserById(payload.sub)
  if (!row) return null
  return { row, token }
}

export async function handleAuthRoute(
  req: IncomingMessage,
  res: ServerResponse,
  pathname: string,
): Promise<boolean> {
  if (!pathname.startsWith('/api/auth/')) return false
  if (corsPreflight(req, res)) return true

  try {
    if (pathname === '/api/auth/register' && req.method === 'POST') {
      const body = await readJsonBody(req)
      const data = asRegisterBody(body)
      if (!data) {
        jsonError(res, 400, 'Dados de cadastro inválidos', 'INVALID_BODY')
        return true
      }
      const row = await registerUser(data)
      const token = signSession(row.id, row.email)
      sendJson(res, 200, { user: toPublicUser(row), token })
      return true
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await readJsonBody(req)
      const email = typeof body.email === 'string' ? body.email : ''
      const senha = typeof body.senha === 'string' ? body.senha : ''
      if (!email || !senha) {
        jsonError(res, 400, 'E-mail e senha são obrigatórios', 'INVALID_BODY')
        return true
      }
      const payload = { email, senha } satisfies LoginBody
      const row = await loginUser(payload.email, payload.senha)
      const token = signSession(row.id, row.email)
      sendJson(res, 200, { user: toPublicUser(row), token })
      return true
    }

    if (pathname === '/api/auth/google' && req.method === 'POST') {
      const body = await readJsonBody(req)
      const profile: GoogleSignupBody = {
        sub: typeof body.sub === 'string' ? body.sub : '',
        nome: typeof body.nome === 'string' ? body.nome : '',
        sobrenome: typeof body.sobrenome === 'string' ? body.sobrenome : '',
        email: typeof body.email === 'string' ? body.email : '',
      }
      const row = await registerGoogleUser(profile)
      const token = signSession(row.id, row.email)
      sendJson(res, 200, { user: toPublicUser(row), token })
      return true
    }

    if (pathname === '/api/auth/me' && req.method === 'GET') {
      const session = await requireUser(req)
      if (!session) {
        jsonError(res, 401, 'Não autenticado', 'UNAUTHORIZED')
        return true
      }
      sendJson(res, 200, { user: toPublicUser(session.row), token: session.token })
      return true
    }

    if (pathname === '/api/auth/forgot-password' && req.method === 'POST') {
      const body = await readJsonBody(req)
      const email = typeof body.email === 'string' ? normalizeEmail(body.email) : ''
      if (!email) {
        jsonError(res, 400, 'E-mail é obrigatório', 'INVALID_BODY')
        return true
      }
      try {
        const created = await createPasswordResetToken(email)
        if (created) await sendPasswordResetEmail(email, created.token)
      } catch (error) {
        console.error('[voemais] forgot-password email error', error)
      }
      sendJson(res, 200, {
        ok: true,
        message: 'Se o e-mail estiver cadastrado, enviaremos as instruções de redefinição.',
      })
      return true
    }

    if (pathname === '/api/auth/reset-password' && req.method === 'POST') {
      const body = await readJsonBody(req)
      const token = typeof body.token === 'string' ? body.token.trim() : ''
      const senha = typeof body.senha === 'string' ? body.senha : ''
      if (!token || !senha) {
        jsonError(res, 400, 'Token e nova senha são obrigatórios', 'INVALID_BODY')
        return true
      }
      await consumePasswordResetToken(token, senha)
      sendJson(res, 200, { ok: true })
      return true
    }

    if (pathname === '/api/auth/account' && req.method === 'DELETE') {
      const session = await requireUser(req)
      if (!session) {
        jsonError(res, 401, 'Não autenticado', 'UNAUTHORIZED')
        return true
      }
      await deleteUserById(session.row.id)
      sendJson(res, 200, { ok: true })
      return true
    }

    if (pathname === '/api/auth/profile' && req.method === 'PUT') {
      const session = await requireUser(req)
      if (!session) {
        jsonError(res, 401, 'Não autenticado', 'UNAUTHORIZED')
        return true
      }
      const body = await readJsonBody(req)
      const telefone = typeof body.telefone === 'string' ? body.telefone : ''
      const plano = typeof body.plano === 'string' ? body.plano : ''
      const endereco = body.endereco
      if (
        !telefone ||
        !plano ||
        !endereco ||
        typeof endereco !== 'object' ||
        Array.isArray(endereco)
      ) {
        jsonError(res, 400, 'Dados de perfil inválidos', 'INVALID_BODY')
        return true
      }
      const e = endereco as Record<string, unknown>
      const payload: ProfileEditBody = {
        telefone,
        plano,
        endereco: {
          cep: typeof e.cep === 'string' ? e.cep : '',
          logradouro: typeof e.logradouro === 'string' ? e.logradouro : '',
          numero: typeof e.numero === 'string' ? e.numero : '',
          complemento: typeof e.complemento === 'string' ? e.complemento : '',
          bairro: typeof e.bairro === 'string' ? e.bairro : '',
          cidade: typeof e.cidade === 'string' ? e.cidade : '',
          estado: typeof e.estado === 'string' ? e.estado : '',
        },
      }
      const row = await updateUserProfile(session.row.id, payload)
      const token = signSession(row.id, row.email)
      sendJson(res, 200, { user: toPublicUser(row), token })
      return true
    }

    jsonError(res, 404, 'Rota não encontrada', 'NOT_FOUND')
    return true
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro interno'
    const status = message === 'Credenciais inválidas' ? 401 : 500
    jsonError(res, status, message, status === 401 ? 'INVALID_CREDENTIALS' : 'SERVER_ERROR')
    return true
  }
}