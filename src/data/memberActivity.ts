import { formatDateBR, formatDateTimeBR } from './cadastroFields'
import { getPlanoNome } from './planos'
import type { User } from '../types'

export type TravelStatus = 'completed' | 'upcoming' | 'cancelled'

export type TravelHistoryItem = {
  id: string
  date: string
  route: string
  airline: string
  airlineCode: string
  status: TravelStatus
  milesEarned: number
}

export type AccessLogItem = {
  id: string
  at: string
  channel: 'web' | 'app'
  device: string
  location: string
  result: 'success' | 'failed'
}

export type MilesLedgerItem = {
  id: string
  date: string
  description: string
  type: 'credit' | 'debit'
  miles: number
  status: 'confirmed' | 'processing'
}

export type AirlineScoreItem = {
  airline: string
  airlineCode: string
  flights: number
  miles: number
  score: number
  tier: string
}

export type MemberActivitySnapshot = {
  milesBalance: number
  milesPending: number
  milesExpiring: number
  milesExpiringOn: string
  travels: TravelHistoryItem[]
  accesses: AccessLogItem[]
  ledger: MilesLedgerItem[]
  airlineScores: AirlineScoreItem[]
}

const AIRLINES = [
  { airline: 'GOL Linhas Aéreas', airlineCode: 'G3' },
  { airline: 'LATAM Airlines', airlineCode: 'LA' },
  { airline: 'Azul Linhas Aéreas', airlineCode: 'AD' },
  { airline: 'Voos Voe Mais', airlineCode: 'VM' },
] as const

function hashMatricula(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0
  }
  return Math.abs(hash)
}

function pick<T>(items: readonly T[], seed: number, index: number): T {
  return items[(seed + index) % items.length]!
}

function daysAgo(isoBase: string, days: number): string {
  const base = new Date(isoBase)
  if (Number.isNaN(base.getTime())) return new Date().toISOString()
  base.setDate(base.getDate() - days)
  return base.toISOString()
}

function planMilesMultiplier(planoId: string): number {
  if (planoId === 'premium') return 2.2
  if (planoId === 'plus') return 1.6
  return 1
}

const TRAVEL_STATUS_LABEL: Record<TravelStatus, string> = {
  completed: 'Concluída',
  upcoming: 'Próxima',
  cancelled: 'Cancelada',
}

export function travelStatusLabel(status: TravelStatus): string {
  return TRAVEL_STATUS_LABEL[status]
}

export function formatActivityDate(iso: string): string {
  return formatDateBR(iso) || iso
}

export function formatActivityDateTime(iso: string): string {
  return formatDateTimeBR(iso)
}

/** Dados de programa do titular (demonstração determinística por matrícula). */
export function getMemberActivity(user: User): MemberActivitySnapshot {
  const seed = hashMatricula(user.matricula)
  const mult = planMilesMultiplier(user.plano)
  const baseDate = user.dataCadastro || new Date().toISOString()
  const planLabel = getPlanoNome(user.plano)

  const routes = [
    'Recife (REC) → São Paulo (GRU)',
    'São Paulo (GRU) → Rio de Janeiro (GIG)',
    'Brasília (BSB) → Salvador (SSA)',
    'Belo Horizonte (CNF) → Recife (REC)',
    'Curitiba (CWB) → Fortaleza (FOR)',
  ]

  const travels: TravelHistoryItem[] = [0, 1, 2, 3].map((i) => {
    const airline = pick(AIRLINES, seed, i)
    const status: TravelStatus =
      i === 0 ? 'upcoming' : i === 3 && seed % 5 === 0 ? 'cancelled' : 'completed'
    const days = i === 0 ? -12 : 18 + i * 41
    const milesEarned =
      status === 'completed' ? Math.round((420 + (seed % 180) + i * 90) * mult) : 0
    return {
      id: `TRV-${user.matricula.slice(-4)}-${i + 1}`,
      date: daysAgo(baseDate, days),
      route: pick(routes, seed, i + 2),
      airline: airline.airline,
      airlineCode: airline.airlineCode,
      status,
      milesEarned,
    }
  })

  const accesses: AccessLogItem[] = [
    {
      id: `ACC-${seed}-1`,
      at: daysAgo(baseDate, 1),
      channel: 'web',
      device: 'Chrome · Windows',
      location: `${user.endereco.cidade || 'Brasil'}/${user.endereco.estado || 'BR'}`,
      result: 'success',
    },
    {
      id: `ACC-${seed}-2`,
      at: daysAgo(baseDate, 4),
      channel: 'web',
      device: 'Chrome · Windows',
      location: `${user.endereco.cidade || 'Brasil'}/${user.endereco.estado || 'BR'}`,
      result: 'success',
    },
    {
      id: `ACC-${seed}-3`,
      at: daysAgo(baseDate, 9),
      channel: 'app',
      device: 'Voe Mais · Android',
      location: 'São Paulo/SP',
      result: 'success',
    },
    {
      id: `ACC-${seed}-4`,
      at: daysAgo(baseDate, 22),
      channel: 'web',
      device: 'Safari · iPhone',
      location: `${user.endereco.cidade || 'Brasil'}/${user.endereco.estado || 'BR'}`,
      result: seed % 7 === 0 ? 'failed' : 'success',
    },
  ]

  const bonusSignup = Math.round(2500 * mult)
  const completedMiles = travels
    .filter((t) => t.status === 'completed')
    .reduce((sum, t) => sum + t.milesEarned, 0)

  const ledger: MilesLedgerItem[] = [
    {
      id: `ML-${seed}-1`,
      date: baseDate,
      description: `Bônus de cadastro — plano ${planLabel}`,
      type: 'credit',
      miles: bonusSignup,
      status: 'confirmed',
    },
    ...travels
      .filter((t) => t.milesEarned > 0)
      .map((t, i) => ({
        id: `ML-${seed}-t${i}`,
        date: t.date,
        description: `Voo ${t.route.split('→')[0]?.trim()} (${t.airlineCode})`,
        type: 'credit' as const,
        miles: t.milesEarned,
        status: 'confirmed' as const,
      })),
    {
      id: `ML-${seed}-d1`,
      date: daysAgo(baseDate, 30),
      description: 'Resgate parcial — desconto em passagem',
      type: 'debit',
      miles: Math.round(800 + (seed % 400)),
      status: 'confirmed',
    },
    {
      id: `ML-${seed}-p1`,
      date: daysAgo(baseDate, 6),
      description: 'Crédito promocional Voos Voe Mais',
      type: 'credit',
      miles: Math.round(350 * mult),
      status: 'processing',
    },
  ]

  const milesBalance = ledger
    .filter((item) => item.status === 'confirmed')
    .reduce((sum, item) => (item.type === 'credit' ? sum + item.miles : sum - item.miles), 0)

  const milesPending = ledger
    .filter((item) => item.status === 'processing' && item.type === 'credit')
    .reduce((sum, item) => sum + item.miles, 0)

  const airlineScores: AirlineScoreItem[] = AIRLINES.map((item, i) => {
    const flights = 1 + ((seed + i * 3) % 6)
    const miles = Math.round((flights * 380 + (seed % 200)) * mult * (i === 3 ? 1.15 : 1))
    const score = Math.min(999, Math.round(520 + flights * 45 + (seed % 80) + i * 22))
    const tier =
      score >= 850 ? 'Elite' : score >= 700 ? 'Gold' : score >= 550 ? 'Silver' : 'Member'
    return {
      airline: item.airline,
      airlineCode: item.airlineCode,
      flights,
      miles,
      score,
      tier,
    }
  }).sort((a, b) => b.score - a.score)

  return {
    milesBalance: Math.max(milesBalance, completedMiles + bonusSignup - 500),
    milesPending,
    milesExpiring: Math.round(1200 + (seed % 900)),
    milesExpiringOn: daysAgo(baseDate, -120).slice(0, 10),
    travels,
    accesses,
    ledger: ledger.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    ),
    airlineScores,
  }
}