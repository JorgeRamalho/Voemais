import { primaryCityFromLabel } from '../data/brazilRegions'
import { foldPlace } from '../data/places'
import type { FormErrors } from '../types'

function foldCompareCity(value: string): string {
  return foldPlace(primaryCityFromLabel(value.trim()))
}

export function isValidEmail(email: string): boolean {
  return /\S+@\S+\.\S+/.test(email)
}

export function isValidCPF(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, '')
  if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) return false
  let sum = 0
  for (let i = 0; i < 9; i++) sum += Number(digits[i]) * (10 - i)
  let rest = (sum * 10) % 11
  if (rest === 10) rest = 0
  if (rest !== Number(digits[9])) return false
  sum = 0
  for (let i = 0; i < 10; i++) sum += Number(digits[i]) * (11 - i)
  rest = (sum * 10) % 11
  if (rest === 10) rest = 0
  return rest === Number(digits[10])
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '')
  return digits.length >= 10 && digits.length <= 11
}

export function isFutureOrToday(dateStr: string): boolean {
  if (!dateStr) return false
  const date = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date >= today
}

export function isAfterDate(start: string, end: string): boolean {
  if (!start || !end) return true
  return new Date(end) >= new Date(start)
}

export function todayISO(): string {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().split('T')[0]
}

export function validateFlightSearch(data: {
  origem: string
  destino: string
  dataIda: string
  dataVolta: string
  passageiros?: string
  comVolta?: boolean
}): FormErrors {
  const errors: FormErrors = {}
  if (!data.origem.trim()) errors.origem = 'Origem é obrigatória'
  if (!data.destino.trim()) errors.destino = 'Destino é obrigatório'
  if (data.origem.trim() && data.destino.trim()) {
    const originKey = foldCompareCity(data.origem)
    const destKey = foldCompareCity(data.destino)
    if (originKey && originKey === destKey) {
      errors.destino = 'Destino deve ser diferente da origem'
    }
  }
  if (!data.dataIda) errors.dataIda = 'Data de ida é obrigatória'
  else if (!isFutureOrToday(data.dataIda)) errors.dataIda = 'Data de ida não pode ser no passado'
  if (data.comVolta) {
    if (!data.dataVolta) errors.dataVolta = 'Data de volta é obrigatória'
    else if (!isAfterDate(data.dataIda, data.dataVolta)) {
      errors.dataVolta = 'Data de volta deve ser após a ida'
    }
  } else if (data.dataVolta && !isAfterDate(data.dataIda, data.dataVolta)) {
    errors.dataVolta = 'Data de volta deve ser após a ida'
  }
  if (!data.passageiros?.trim()) {
    errors.passageiros = 'Selecione a quantidade de passageiros'
  }
  return errors
}

export function validateHotelSearch(data: {
  destino: string
  checkin: string
  checkout: string
}): FormErrors {
  const errors: FormErrors = {}
  if (!data.destino.trim()) errors.destino = 'Destino é obrigatório'
  if (!data.checkin) errors.checkin = 'Check-in é obrigatório'
  else if (!isFutureOrToday(data.checkin)) errors.checkin = 'Check-in não pode ser no passado'
  if (!data.checkout) errors.checkout = 'Check-out é obrigatório'
  else if (!isAfterDate(data.checkin, data.checkout)) errors.checkout = 'Check-out deve ser após check-in'
  return errors
}

export function validateRentSearch(data: {
  retirada: string
  devolucao: string
  dataRetirada: string
  dataDevolucao: string
}): FormErrors {
  const errors: FormErrors = {}
  if (!data.retirada.trim()) errors.retirada = 'Local de retirada é obrigatório'
  if (!data.devolucao.trim()) errors.devolucao = 'Local de devolução é obrigatório'
  if (!data.dataRetirada) errors.dataRetirada = 'Data de retirada é obrigatória'
  else if (!isFutureOrToday(data.dataRetirada)) errors.dataRetirada = 'Data de retirada não pode ser no passado'
  if (!data.dataDevolucao) errors.dataDevolucao = 'Data de devolução é obrigatória'
  else if (!isAfterDate(data.dataRetirada, data.dataDevolucao)) {
    errors.dataDevolucao = 'Devolução deve ser após a retirada'
  }
  return errors
}

export function validatePasseioSearch(data: { destino: string; data: string }): FormErrors {
  const errors: FormErrors = {}
  if (!data.destino.trim()) errors.destino = 'Destino é obrigatório'
  if (!data.data) errors.data = 'Data é obrigatória'
  else if (!isFutureOrToday(data.data)) errors.data = 'Data não pode ser no passado'
  return errors
}

export function validateBarSearch(data: { local: string; data: string }): FormErrors {
  const errors: FormErrors = {}
  if (!data.local.trim()) errors.local = 'Cidade ou bairro é obrigatório'
  if (!data.data) errors.data = 'Data é obrigatória'
  else if (!isFutureOrToday(data.data)) errors.data = 'Data não pode ser no passado'
  return errors
}

export function validateRestaurantSearch(data: { local: string; data: string }): FormErrors {
  const errors: FormErrors = {}
  if (!data.local.trim()) errors.local = 'Cidade ou bairro é obrigatório'
  if (!data.data) errors.data = 'Data é obrigatória'
  else if (!isFutureOrToday(data.data)) errors.data = 'Data não pode ser no passado'
  return errors
}

export function validateQuickRegister(data: {
  nome: string
  email: string
  telefone: string
}): FormErrors {
  const errors: FormErrors = {}
  const nome = data.nome.trim()
  if (!nome) errors.nome = 'Nome é obrigatório'
  else if (nome.split(/\s+/).length < 2) errors.nome = 'Informe nome e sobrenome'
  if (!data.email.trim()) errors.email = 'E-mail é obrigatório'
  else if (!isValidEmail(data.email)) errors.email = 'E-mail inválido'
  if (data.telefone && !isValidPhone(data.telefone)) errors.telefone = 'Telefone inválido'
  return errors
}
