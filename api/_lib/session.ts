import { createHmac, timingSafeEqual } from 'node:crypto'

const DEFAULT_DEV_SECRET = 'voemais-dev-session-secret-change-in-production'

type SessionPayload = {
  sub: string
  email: string
  iat: number
}

function sessionSecret(): string {
  return process.env.AUTH_SECRET?.trim() || DEFAULT_DEV_SECRET
}

function encodePayload(payload: SessionPayload): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
}

function decodePayload(encoded: string): SessionPayload | null {
  try {
    const json = Buffer.from(encoded, 'base64url').toString('utf8')
    const parsed = JSON.parse(json) as SessionPayload
    if (!parsed.sub || !parsed.email || typeof parsed.iat !== 'number') return null
    return parsed
  } catch {
    return null
  }
}

export function signSession(userId: string, email: string): string {
  const payload: SessionPayload = { sub: userId, email, iat: Date.now() }
  const encoded = encodePayload(payload)
  const sig = createHmac('sha256', sessionSecret()).update(encoded).digest('base64url')
  return `${encoded}.${sig}`
}

export function verifySession(token: string): SessionPayload | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts
  const expected = createHmac('sha256', sessionSecret()).update(encoded).digest('base64url')
  try {
    const a = Buffer.from(sig, 'utf8')
    const b = Buffer.from(expected, 'utf8')
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  } catch {
    return null
  }
  return decodePayload(encoded)
}

export function bearerToken(authorization: string | undefined): string | null {
  if (!authorization?.startsWith('Bearer ')) return null
  const token = authorization.slice('Bearer '.length).trim()
  return token || null
}