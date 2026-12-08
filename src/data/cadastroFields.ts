import { getPlanoNome } from './planos'
import type { User } from '../types'

export type CadastroFieldGroupId = 'pessoal' | 'contato' | 'documento' | 'endereco' | 'plano'

export const CADASTRO_GROUP_EMOJI: Record<CadastroFieldGroupId, string> = {
  pessoal: '👤',
  contato: '📇',
  documento: '🪪',
  endereco: '🏠',
  plano: '💎',
}

export const CADASTRO_FIELD_GROUPS: {
  id: CadastroFieldGroupId
  label: string
  emoji: string
}[] = [
  { id: 'pessoal', label: 'Dados pessoais', emoji: CADASTRO_GROUP_EMOJI.pessoal },
  { id: 'contato', label: 'Contato', emoji: CADASTRO_GROUP_EMOJI.contato },
  { id: 'documento', label: 'Documento', emoji: CADASTRO_GROUP_EMOJI.documento },
  { id: 'endereco', label: 'Endereço', emoji: CADASTRO_GROUP_EMOJI.endereco },
  { id: 'plano', label: 'Assinatura', emoji: CADASTRO_GROUP_EMOJI.plano },
]

export const CADASTRO_FIELD_EMOJI: Record<string, string> = {
  nome: '🙂',
  sobrenome: '👤',
  genero: '⚧️',
  dataNascimento: '🎂',
  email: '✉️',
  telefone: '📱',
  cpf: '🪪',
  cep: '📮',
  logradouro: '🛣️',
  numero: '🔢',
  complemento: '🏷️',
  bairro: '🏘️',
  cidade: '🌆',
  estado: '🗺️',
  plano: '💎',
  termos: '📜',
}

export const FORM_BOARD_EMOJI = {
  panel: '📊',
  formData: '📝',
  updated: '🕒',
  export: '📥',
  print: '🖨️',
  edit: '✏️',
  holder: '✈️',
  completeness: '✅',
  location: '🏙️',
  birth: '🎂',
  progress: '📈',
  inventory: '🗃️',
  details: '🗂️',
  search: '🔎',
  filter: '🧩',
  sort: '↕️',
  empty: '🔍',
  clear: '🧹',
  copy: '📋',
  copied: '✅',
  alert: '⚠️',
  complete: '🚀',
  statusOk: '✅',
  statusPending: '⏳',
  home: '🏠',
  activity: '🧾',
} as const

export function getFieldEmoji(fieldId: string): string {
  return CADASTRO_FIELD_EMOJI[fieldId] ?? '📌'
}

export function getGroupEmoji(groupId: CadastroFieldGroupId): string {
  return CADASTRO_GROUP_EMOJI[groupId]
}

export function getPlanoEmoji(planoId: string): string {
  if (planoId === 'premium') return '🥇'
  if (planoId === 'plus') return '🥈'
  if (planoId === 'basico') return '🥉'
  return '💎'
}

export type CadastroFieldSort = 'priority' | 'label' | 'value'

/** Menor número = maior relevância no inventário e exportações. */
export const CADASTRO_FIELD_PRIORITY: Record<string, number> = {
  nome: 1,
  sobrenome: 2,
  email: 3,
  telefone: 4,
  cpf: 5,
  dataNascimento: 6,
  genero: 7,
  plano: 8,
  logradouro: 9,
  numero: 10,
  cidade: 11,
  estado: 12,
  cep: 13,
  complemento: 14,
  bairro: 15,
  termos: 16,
}

export function getCadastroFieldPriority(fieldId: string): number {
  return CADASTRO_FIELD_PRIORITY[fieldId] ?? 999
}

export function sortCadastroFields(
  fields: CadastroFieldDef[],
  mode: CadastroFieldSort,
  user: User,
): CadastroFieldDef[] {
  const items = [...fields]
  if (mode === 'priority') {
    return items.sort(
      (a, b) => getCadastroFieldPriority(a.id) - getCadastroFieldPriority(b.id),
    )
  }
  if (mode === 'value') {
    return items.sort((a, b) =>
      a.getValue(user).localeCompare(b.getValue(user), 'pt-BR', { sensitivity: 'base' }),
    )
  }
  return items.sort((a, b) =>
    a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }),
  )
}

export type CadastroFieldDef = {
  id: string
  label: string
  emoji: string
  group: CadastroFieldGroupId
  required: boolean
  highlight?: boolean
  /** Exclui do inventário (permanece no detalhe, CSV e completude). */
  showInInventory?: boolean
  /** Campos com a mesma chave aparecem uma só vez no inventário (maior relevância). */
  inventoryKey?: string
  getValue: (user: User) => string
}

/** Lista única para o inventário: sem catálogo de planos, sem duplicatas por id/chave. */
export function getCadastroInventoryFields(): CadastroFieldDef[] {
  const seenIds = new Set<string>()
  const byKey = new Map<string, CadastroFieldDef>()
  const ordered: CadastroFieldDef[] = []

  for (const field of CADASTRO_FIELDS) {
    if (field.showInInventory === false) continue
    if (seenIds.has(field.id)) continue
    seenIds.add(field.id)

    const key = field.inventoryKey ?? field.id
    const existing = byKey.get(key)
    if (existing) {
      if (getCadastroFieldPriority(field.id) < getCadastroFieldPriority(existing.id)) {
        const idx = ordered.indexOf(existing)
        if (idx >= 0) ordered[idx] = field
        byKey.set(key, field)
      }
      continue
    }
    byKey.set(key, field)
    ordered.push(field)
  }

  return ordered
}

export function formatDateBR(value: string): string {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    const [year, month, day] = value.slice(0, 10).split('-')
    return `${day}/${month}/${year}`
  }
  return value
}

export function formatDateTimeBR(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return formatDateBR(value)
  return date.toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

export function ageFromBirthDate(value: string): number | null {
  if (!value) return null
  const iso = /^\d{4}-\d{2}-\d{2}/.test(value)
    ? value.slice(0, 10)
    : value.replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, '$3-$2-$1')
  const birth = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(birth.getTime())) return null
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age -= 1
  return age >= 0 && age < 130 ? age : null
}

export const CADASTRO_FIELDS: CadastroFieldDef[] = [
  {
    id: 'nome',
    label: 'Nome',
    emoji: CADASTRO_FIELD_EMOJI.nome,
    group: 'pessoal',
    required: true,
    highlight: true,
    getValue: (user) => user.nome,
  },
  {
    id: 'sobrenome',
    label: 'Sobrenome',
    emoji: CADASTRO_FIELD_EMOJI.sobrenome,
    group: 'pessoal',
    required: true,
    getValue: (user) => user.sobrenome,
  },
  {
    id: 'email',
    label: 'E-mail',
    emoji: CADASTRO_FIELD_EMOJI.email,
    group: 'contato',
    required: true,
    getValue: (user) => user.email,
  },
  {
    id: 'telefone',
    label: 'Telefone',
    emoji: CADASTRO_FIELD_EMOJI.telefone,
    group: 'contato',
    required: true,
    getValue: (user) => user.telefone,
  },
  {
    id: 'cpf',
    label: 'CPF',
    emoji: CADASTRO_FIELD_EMOJI.cpf,
    group: 'documento',
    required: true,
    getValue: (user) => user.cpf,
  },
  {
    id: 'dataNascimento',
    label: 'Data de nascimento',
    emoji: CADASTRO_FIELD_EMOJI.dataNascimento,
    group: 'pessoal',
    required: true,
    getValue: (user) => formatDateBR(user.dataNascimento),
  },
  {
    id: 'genero',
    label: 'Gênero',
    emoji: CADASTRO_FIELD_EMOJI.genero,
    group: 'pessoal',
    required: true,
    getValue: (user) => user.genero,
  },
  {
    id: 'plano',
    label: 'Plano',
    emoji: CADASTRO_FIELD_EMOJI.plano,
    group: 'plano',
    required: true,
    getValue: (user) => getPlanoNome(user.plano),
  },
  {
    id: 'logradouro',
    label: 'Logradouro',
    emoji: CADASTRO_FIELD_EMOJI.logradouro,
    group: 'endereco',
    required: true,
    getValue: (user) => user.endereco.logradouro,
  },
  {
    id: 'numero',
    label: 'Número',
    emoji: CADASTRO_FIELD_EMOJI.numero,
    group: 'endereco',
    required: true,
    getValue: (user) => user.endereco.numero,
  },
  {
    id: 'cidade',
    label: 'Cidade',
    emoji: CADASTRO_FIELD_EMOJI.cidade,
    group: 'endereco',
    required: true,
    getValue: (user) => user.endereco.cidade,
  },
  {
    id: 'estado',
    label: 'Estado',
    emoji: CADASTRO_FIELD_EMOJI.estado,
    group: 'endereco',
    required: true,
    getValue: (user) => user.endereco.estado,
  },
  {
    id: 'cep',
    label: 'CEP',
    emoji: CADASTRO_FIELD_EMOJI.cep,
    group: 'endereco',
    required: true,
    getValue: (user) => user.endereco.cep,
  },
  {
    id: 'complemento',
    label: 'Complemento',
    emoji: CADASTRO_FIELD_EMOJI.complemento,
    group: 'endereco',
    required: false,
    getValue: (user) => user.endereco.complemento,
  },
  {
    id: 'bairro',
    label: 'Bairro',
    emoji: CADASTRO_FIELD_EMOJI.bairro,
    group: 'endereco',
    required: true,
    getValue: (user) => user.endereco.bairro,
  },
  {
    id: 'termos',
    label: 'Termos de uso',
    emoji: CADASTRO_FIELD_EMOJI.termos,
    group: 'plano',
    required: true,
    showInInventory: false,
    getValue: (user) => (user.termosAceitos ? 'Aceitos' : ''),
  },
]

export const EMPTY_FIELD_LABEL = 'Não informado'

export function displayFieldValue(value: string): string {
  const trimmed = value.trim()
  return trimmed || EMPTY_FIELD_LABEL
}

export function isFieldFilled(value: string): boolean {
  return value.trim().length > 0
}

export function getCadastroCompleteness(user: User) {
  const required = CADASTRO_FIELDS.filter((field) => field.required)
  const filled = required.filter((field) => isFieldFilled(field.getValue(user)))
  const percent = required.length === 0 ? 0 : Math.round((filled.length / required.length) * 100)
  return {
    filled: filled.length,
    total: required.length,
    percent,
  }
}

export function getGroupCompleteness(user: User, group: CadastroFieldGroupId) {
  const fields = CADASTRO_FIELDS.filter((field) => field.group === group && field.required)
  const filled = fields.filter((field) => isFieldFilled(field.getValue(user)))
  const percent = fields.length === 0 ? 0 : Math.round((filled.length / fields.length) * 100)
  return { filled: filled.length, total: fields.length, percent }
}

export function formatAddressLine(user: User): string {
  const { logradouro, numero, complemento, bairro, cidade, estado, cep } = user.endereco
  const street = [logradouro, numero].filter(Boolean).join(', ')
  const extra = [complemento, bairro].filter(Boolean).join(' · ')
  const city = [cidade, estado].filter(Boolean).join('/')
  return [street, extra, city, cep].filter(Boolean).join(' — ')
}
