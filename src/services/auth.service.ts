import type { GoogleSignupProfile } from '../lib/googleSignup'
import type { LoginData, RegisterData, User } from '../types'
import type { ProfileEditPayload } from '../utils/cadastroAccount'
import { api, ApiError } from './api/client'

const AUTH_KEY = 'voemais_auth'
const TOKEN_KEY = 'voemais_token'

export interface AuthSession {
  user: User
  token: string
}

type AuthApiResponse = AuthSession

function mapUser(user: User): User {
  return user
}

export const authService = {
  async login(data: LoginData): Promise<AuthSession> {
    const session = await api.post<AuthApiResponse>('/auth/login', {
      email: data.email,
      senha: data.senha,
    })
    const normalized = { user: mapUser(session.user), token: session.token }
    this.saveSession(normalized, data.remember)
    return normalized
  },

  async register(data: RegisterData): Promise<AuthSession> {
    const session = await api.post<AuthApiResponse>('/auth/register', data)
    const normalized = { user: mapUser(session.user), token: session.token }
    this.saveSession(normalized, true)
    return normalized
  },

  async updateProfile(payload: ProfileEditPayload): Promise<AuthSession> {
    const session = await api.put<AuthApiResponse>('/auth/profile', payload)
    const normalized = { user: mapUser(session.user), token: session.token }
    const persisted = localStorage.getItem(AUTH_KEY) !== null
    this.saveSession(normalized, persisted)
    return normalized
  },

  async registerWithGoogle(profile: GoogleSignupProfile): Promise<AuthSession> {
    const session = await api.post<AuthApiResponse>('/auth/google', profile)
    const normalized = { user: mapUser(session.user), token: session.token }
    this.saveSession(normalized, true)
    return normalized
  },

  async refreshSession(): Promise<AuthSession | null> {
    try {
      const current = this.getSession()
      if (!current) return null
      const session = await api.get<AuthApiResponse>('/auth/me')
      const normalized = { user: mapUser(session.user), token: session.token }
      const persisted = localStorage.getItem(AUTH_KEY) !== null
      this.saveSession(normalized, persisted)
      return normalized
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        this.logout()
        return null
      }
      return this.getSession()
    }
  },

  saveSession(session: AuthSession, persist = true) {
    const storage = persist ? localStorage : sessionStorage
    const other = persist ? sessionStorage : localStorage
    other.removeItem(AUTH_KEY)
    other.removeItem(TOKEN_KEY)
    storage.setItem(AUTH_KEY, JSON.stringify(session.user))
    storage.setItem(TOKEN_KEY, session.token)
  },

  getSession(): AuthSession | null {
    const userStr = localStorage.getItem(AUTH_KEY) ?? sessionStorage.getItem(AUTH_KEY)
    const token = localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)
    if (!userStr || !token) return null
    try {
      return { user: JSON.parse(userStr) as User, token }
    } catch {
      return null
    }
  },

  logout() {
    localStorage.removeItem(AUTH_KEY)
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(AUTH_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  },

  isAuthenticated(): boolean {
    return this.getSession() !== null
  },

  async deleteAccount(): Promise<void> {
    await api.delete<{ ok: boolean }>('/auth/account')
    this.logout()
  },

  async forgotPassword(email: string): Promise<string> {
    const data = await api.post<{ ok: boolean; message: string }>('/auth/forgot-password', { email })
    return data.message
  },

  async resetPassword(token: string, senha: string): Promise<void> {
    await api.post<{ ok: boolean }>('/auth/reset-password', { token, senha })
  },
}