import { decodeGoogleCredential, namesFromGooglePayload } from '../lib/googleAuth'
import type { LoginData, RegisterData, User } from '../types'

const AUTH_KEY = 'voemais_auth'
const TOKEN_KEY = 'voemais_token'

export interface AuthSession {
  user: User
  token: string
}

const mockUser: User = {
  id: 'VM-2026-001',
  matricula: 'VM-2026-001',
  nome: 'Carlos',
  sobrenome: 'Silva',
  email: 'carlos.silva@email.com',
  telefone: '(11) 99999-8888',
  cpf: '123.456.789-00',
  dataNascimento: '15/06/1990',
  genero: 'Masculino',
  endereco: {
    cep: '01310-100',
    logradouro: 'Av. Paulista',
    numero: '1000',
    complemento: 'Apto 42',
    bairro: 'Bela Vista',
    cidade: 'São Paulo',
    estado: 'SP',
  },
  tipoSanguineo: 'O+',
  emergenciaContato: 'Maria Silva',
  emergenciaTelefone: '(11) 97777-6666',
  dataCadastro: new Date().toLocaleDateString('pt-BR'),
  plano: 'premium',
  status: 'active',
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

function buildGoogleUser(payload: ReturnType<typeof decodeGoogleCredential>): User {
  const { nome, sobrenome } = namesFromGooglePayload(payload)
  const email = payload.email?.trim()
  if (!email) throw new Error('E-mail não disponível na conta Google')
  const idSuffix =
    payload.sub.replace(/\W/g, '').slice(-8).toUpperCase() || Date.now().toString(36).toUpperCase()
  return {
    ...mockUser,
    id: `google-${payload.sub}`,
    matricula: `VM-G-${idSuffix}`,
    nome,
    sobrenome,
    email,
    cpf: '',
    telefone: '',
    dataNascimento: '',
    genero: '',
    endereco: {
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      estado: '',
    },
    tipoSanguineo: '',
    emergenciaContato: '',
    emergenciaTelefone: '',
    dataCadastro: new Date().toLocaleDateString('pt-BR'),
    plano: 'basico',
    status: 'pending',
  }
}

export const authService = {
  async login(data: LoginData): Promise<AuthSession> {
    await delay(800)
    if (data.email === 'demo@voeMais.com' && data.senha === 'demo123') {
      const session: AuthSession = { user: { ...mockUser, email: data.email }, token: 'mock-jwt-token' }
      this.saveSession(session, data.remember)
      return session
    }
    if (!data.email || !data.senha) throw new Error('Credenciais inválidas')
    const session: AuthSession = {
      user: { ...mockUser, email: data.email, nome: data.email.split('@')[0] },
      token: `token-${Date.now()}`,
    }
    this.saveSession(session, data.remember)
    return session
  },

  async loginWithGoogle(credential: string, remember = true): Promise<AuthSession> {
    await delay(500)
    const payload = decodeGoogleCredential(credential)
    const session: AuthSession = {
      user: buildGoogleUser(payload),
      token: `google-${payload.sub}`,
    }
    this.saveSession(session, remember)
    return session
  },

  async register(data: RegisterData): Promise<AuthSession> {
    await delay(1200)
    const session: AuthSession = {
      user: {
        ...mockUser,
        nome: data.nome,
        sobrenome: data.sobrenome,
        email: data.email,
        telefone: data.telefone,
        cpf: data.cpf,
        plano: data.plano,
      },
      token: `token-${Date.now()}`,
    }
    this.saveSession(session, true)
    return session
  },

  saveSession(session: AuthSession, persist = true) {
    const storage = persist ? localStorage : sessionStorage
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