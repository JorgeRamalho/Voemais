import type { GoogleSignupProfile } from '../lib/googleSignup'
import type { Endereco, RegisterData, User } from '../types'
import { isValidPhone } from './validation'

export interface ProfileEditPayload {
  telefone: string
  endereco: Endereco
  plano: string
}

export type ProfileEditErrors = Partial<
  Record<
    | 'telefone'
    | 'cep'
    | 'logradouro'
    | 'numero'
    | 'bairro'
    | 'cidade'
    | 'estado'
    | 'plano'
    | 'form',
    string
  >
>

export function validateProfileEdit(payload: ProfileEditPayload): ProfileEditErrors {
  const errors: ProfileEditErrors = {}
  if (!payload.telefone.trim()) errors.telefone = 'Telefone é obrigatório'
  else if (!isValidPhone(payload.telefone)) errors.telefone = 'Telefone inválido'
  if (!payload.endereco.cep.trim()) errors.cep = 'CEP é obrigatório'
  if (!payload.endereco.logradouro.trim()) errors.logradouro = 'Logradouro é obrigatório'
  if (!payload.endereco.numero.trim()) errors.numero = 'Número é obrigatório'
  if (!payload.endereco.bairro.trim()) errors.bairro = 'Bairro é obrigatório'
  if (!payload.endereco.cidade.trim()) errors.cidade = 'Cidade é obrigatória'
  if (!payload.endereco.estado.trim()) errors.estado = 'Estado é obrigatório'
  if (!payload.plano.trim()) errors.plano = 'Selecione um plano'
  return errors
}

export function mergeProfileEdit(user: User, payload: ProfileEditPayload): User {
  return {
    ...user,
    telefone: payload.telefone.trim(),
    endereco: {
      cep: payload.endereco.cep.trim(),
      logradouro: payload.endereco.logradouro.trim(),
      numero: payload.endereco.numero.trim(),
      complemento: payload.endereco.complemento.trim(),
      bairro: payload.endereco.bairro.trim(),
      cidade: payload.endereco.cidade.trim(),
      estado: payload.endereco.estado,
    },
    plano: payload.plano,
    ultimaAtualizacao: new Date().toISOString(),
  }
}

export const ACCOUNTS_KEY = 'voemais_accounts'

export interface StoredAccount {
  email: string
  senha: string
  user: User
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function emptyEndereco(): Endereco {
  return {
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
  }
}

function nextMatricula(prefix = 'VM'): string {
  const year = new Date().getFullYear()
  const stamp = String(Date.now()).slice(-6)
  return `${prefix}-${year}-${stamp}`
}

export function userFromRegisterData(data: RegisterData): User {
  const matricula = nextMatricula('VM')
  return {
    id: matricula,
    matricula,
    nome: data.nome.trim(),
    sobrenome: data.sobrenome.trim(),
    email: normalizeEmail(data.email),
    telefone: data.telefone.trim(),
    cpf: data.cpf.trim(),
    dataNascimento: data.dataNascimento.trim(),
    genero: data.genero,
    endereco: {
      cep: data.cep.trim(),
      logradouro: data.logradouro.trim(),
      numero: data.numero.trim(),
      complemento: data.complemento.trim(),
      bairro: data.bairro.trim(),
      cidade: data.cidade.trim(),
      estado: data.estado,
    },
    tipoSanguineo: data.tipoSanguineo.trim(),
    emergenciaContato: data.emergenciaContato.trim(),
    emergenciaTelefone: data.emergenciaTelefone.trim(),
    dataCadastro: new Date().toISOString(),
    plano: data.plano,
    status: 'active',
    termosAceitos: data.termos,
  }
}

export function userFromGoogleProfile(profile: GoogleSignupProfile): User {
  const suffix = (profile.sub || String(Date.now())).replace(/\W/g, '').slice(-8)
  const matricula = `VM-G-${suffix}`
  return {
    id: matricula,
    matricula,
    nome: (profile.nome || profile.email.split('@')[0]).trim(),
    sobrenome: profile.sobrenome.trim(),
    email: normalizeEmail(profile.email),
    telefone: '',
    cpf: '',
    dataNascimento: '',
    genero: '',
    endereco: emptyEndereco(),
    tipoSanguineo: '',
    emergenciaContato: '',
    emergenciaTelefone: '',
    dataCadastro: new Date().toISOString(),
    plano: 'basico',
    status: 'pending',
    termosAceitos: false,
  }
}

export function loadAccounts(): StoredAccount[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as StoredAccount[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function findAccountByEmail(email: string): StoredAccount | undefined {
  const key = normalizeEmail(email)
  return loadAccounts().find((account) => normalizeEmail(account.email) === key)
}

export function upsertAccount(account: StoredAccount) {
  const email = normalizeEmail(account.email)
  const next = loadAccounts().filter((item) => normalizeEmail(item.email) !== email)
  next.push({ ...account, email, user: { ...account.user, email } })
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next))
}

export function fullName(user: Pick<User, 'nome' | 'sobrenome'>): string {
  return [user.nome, user.sobrenome].filter(Boolean).join(' ').trim()
}

export function userInitials(user: Pick<User, 'nome' | 'sobrenome'>): string {
  const first = user.nome.trim().charAt(0)
  const last = user.sobrenome.trim().charAt(0)
  const initials = `${first}${last}`.toUpperCase()
  return initials || 'VM'
}
