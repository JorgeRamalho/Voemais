import { jwtDecode } from 'jwt-decode'

export interface GoogleIdTokenPayload {
  sub: string
  email?: string
  email_verified?: boolean
  name?: string
  given_name?: string
  family_name?: string
  picture?: string
}

export function decodeGoogleCredential(credential: string): GoogleIdTokenPayload {
  return jwtDecode<GoogleIdTokenPayload>(credential)
}

export function namesFromGooglePayload(payload: GoogleIdTokenPayload): {
  nome: string
  sobrenome: string
} {
  const given = payload.given_name?.trim()
  const family = payload.family_name?.trim()
  if (given && family) return { nome: given, sobrenome: family }
  if (given) return { nome: given, sobrenome: '—' }
  const full = payload.name?.trim()
  if (full) {
    const parts = full.split(/\s+/)
    const nome = parts[0] ?? 'Viajante'
    const rest = parts.slice(1).join(' ')
    return { nome, sobrenome: rest || '—' }
  }
  return { nome: 'Viajante', sobrenome: '—' }
}
