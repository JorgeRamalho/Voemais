import type { GoogleSignupProfile } from '../lib/googleSignup'
import type { LoginData, RegisterData, User } from '../types'
import {
  findAccountByEmail,
  mergeProfileEdit,
  upsertAccount,
  userFromGoogleProfile,
  userFromRegisterData,
  type ProfileEditPayload,
} from '../utils/cadastroAccount'

const AUTH_KEY = 'voemais_auth'
const TOKEN_KEY = 'voemais_token'

export interface AuthSession {
  user: User
  token: string
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const authService = {
  async login(data: LoginData): Promise<AuthSession> {
    await delay(600)
    const account = findAccountByEmail(data.email)
    if (!account || !account.senha || account.senha !== data.senha) {
      throw new Error('Credenciais inválidas')
    }
    const session: AuthSession = {
      user: account.user,
      token: `token-${Date.now()}`,
    }
    this.saveSession(session, data.remember)
    return session
  },

  async register(data: RegisterData): Promise<AuthSession> {
    await delay(900)
    const existing = findAccountByEmail(data.email)
    const user = userFromRegisterData(data)
    if (existing) {
      user.id = existing.user.id
      user.matricula = existing.user.matricula
      user.dataCadastro = existing.user.dataCadastro
    }
    upsertAccount({ email: user.email, senha: data.senha, user })
    const session: AuthSession = { user, token: `token-${Date.now()}` }
    this.saveSession(session, true)
    return session
  },

  async updateProfile(payload: ProfileEditPayload): Promise<AuthSession> {
    await delay(500)
    const session = this.getSession()
    if (!session) throw new Error('Sessão expirada')
    const account = findAccountByEmail(session.user.email)
    if (!account) throw new Error('Conta não encontrada')
    const user = mergeProfileEdit(session.user, payload)
    upsertAccount({ ...account, user })
    const next: AuthSession = { user, token: session.token }
    const persisted = localStorage.getItem(AUTH_KEY) !== null
    this.saveSession(next, persisted)
    return next
  },

  async registerWithGoogle(profile: GoogleSignupProfile): Promise<AuthSession> {
    await delay(500)
    if (!profile.email) throw new Error('Conta Google sem e-mail')
    const existing = findAccountByEmail(profile.email)
    const user = existing?.user ?? userFromGoogleProfile(profile)
    if (!existing) {
      upsertAccount({ email: user.email, senha: '', user })
    }
    const session: AuthSession = { user, token: `google-${Date.now()}` }
    this.saveSession(session, true)
    return session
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
}
