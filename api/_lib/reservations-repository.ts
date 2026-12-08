import { hasDatabaseUrl, getSql } from './db.js'

export type ReservationKind = 'flight' | 'hotel'
export type ReservationStatus = 'confirmed' | 'cancelled' | 'pending'

export type ReservationRow = {
  id: string
  user_id: string
  kind: ReservationKind
  status: ReservationStatus
  reference_code: string
  title: string
  subtitle: string
  amount_cents: number
  currency: string
  search_params: Record<string, unknown>
  item_snapshot: Record<string, unknown>
  travel_date: Date | string | null
  created_at: Date | string
}

export type CreateReservationInput = {
  userId: string
  kind: ReservationKind
  title: string
  subtitle?: string
  amountCents: number
  searchParams: Record<string, unknown>
  itemSnapshot: Record<string, unknown>
  travelDate?: string | null
}

const memoryReservations = new Map<string, ReservationRow>()

function nextId(): string {
  return `res-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function nextReference(): string {
  const stamp = String(Date.now()).slice(-8)
  return `VM-R-${stamp}`
}

function rowToPublic(row: ReservationRow) {
  const created =
    row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString()
  const travel =
    row.travel_date == null
      ? null
      : row.travel_date instanceof Date
        ? row.travel_date.toISOString()
        : new Date(row.travel_date).toISOString()
  return {
    id: row.id,
    kind: row.kind,
    status: row.status,
    referenceCode: row.reference_code,
    title: row.title,
    subtitle: row.subtitle,
    amountCents: row.amount_cents,
    currency: row.currency,
    searchParams: row.search_params,
    itemSnapshot: row.item_snapshot,
    travelDate: travel,
    createdAt: created,
  }
}

export async function createReservation(input: CreateReservationInput) {
  const row: ReservationRow = {
    id: nextId(),
    user_id: input.userId,
    kind: input.kind,
    status: 'confirmed',
    reference_code: nextReference(),
    title: input.title,
    subtitle: input.subtitle ?? '',
    amount_cents: input.amountCents,
    currency: 'BRL',
    search_params: input.searchParams,
    item_snapshot: input.itemSnapshot,
    travel_date: input.travelDate ?? null,
    created_at: new Date().toISOString(),
  }
  if (hasDatabaseUrl()) {
    const sql = getSql()
    await sql`
      INSERT INTO reservations (
        id, user_id, kind, status, reference_code, title, subtitle,
        amount_cents, currency, search_params, item_snapshot, travel_date, created_at
      ) VALUES (
        ${row.id}, ${row.user_id}, ${row.kind}, ${row.status}, ${row.reference_code},
        ${row.title}, ${row.subtitle}, ${row.amount_cents}, ${row.currency},
        ${JSON.stringify(row.search_params)}::jsonb,
        ${JSON.stringify(row.item_snapshot)}::jsonb,
        ${row.travel_date}, ${row.created_at}
      )
    `
  } else {
    memoryReservations.set(row.id, row)
  }
  return rowToPublic(row)
}

export async function listReservationsByUser(userId: string) {
  if (hasDatabaseUrl()) {
    const sql = getSql()
    const rows = (await sql`
      SELECT * FROM reservations
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT 100
    `) as ReservationRow[]
    return rows.map((row) => {
      if (typeof row.search_params === 'string') {
        try {
          row.search_params = JSON.parse(row.search_params) as Record<string, unknown>
        } catch {
          row.search_params = {}
        }
      }
      if (typeof row.item_snapshot === 'string') {
        try {
          row.item_snapshot = JSON.parse(row.item_snapshot) as Record<string, unknown>
        } catch {
          row.item_snapshot = {}
        }
      }
      return rowToPublic(row)
    })
  }
  return [...memoryReservations.values()]
    .filter((r) => r.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map(rowToPublic)
}