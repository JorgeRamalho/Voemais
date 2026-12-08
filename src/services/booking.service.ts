import { api } from './api/client'

export interface FlightResult {
  id: string
  airline: string
  icon: string
  departure: string
  departureTime: string
  arrival: string
  arrivalTime: string
  duration: string
  stops: string
  price: number
}

export interface HotelResult {
  id: string
  name: string
  icon: string
  location: string
  rating: number
  stars: number
  amenities: string[]
  pricePerNight: number
}

export interface FlightSearchParams {
  origem: string
  destino: string
  dataIda: string
  dataVolta?: string
  passageiros: string
  classe?: string
}

export interface HotelSearchParams {
  destino: string
  checkin: string
  checkout: string
  hospedes: string
}

export type ReservationKind = 'flight' | 'hotel'

export type ReservationRecord = {
  id: string
  kind: ReservationKind
  status: 'confirmed' | 'cancelled' | 'pending'
  referenceCode: string
  title: string
  subtitle: string
  amountCents: number
  currency: string
  travelDate: string | null
  createdAt: string
}

export type CreateReservationPayload = {
  kind: ReservationKind
  title: string
  subtitle?: string
  amountCents: number
  searchParams: Record<string, unknown>
  itemSnapshot: Record<string, unknown>
  travelDate?: string | null
}

type SearchFlightsResponse = { results: FlightResult[]; total: number }
type SearchHotelsResponse = { results: HotelResult[]; total: number }

export const bookingService = {
  async searchFlights(params: FlightSearchParams): Promise<FlightResult[]> {
    const data = await api.post<SearchFlightsResponse>('/flights/search', params)
    return data.results
  },

  async searchHotels(params: HotelSearchParams): Promise<HotelResult[]> {
    const data = await api.post<SearchHotelsResponse>('/hotels/search', params)
    return data.results
  },

  async submitContact(data: { nome: string; email: string; mensagem: string }): Promise<void> {
    await api.post<{ ok: boolean; id: string }>('/contact', data)
  },

  async createReservation(payload: CreateReservationPayload): Promise<ReservationRecord> {
    const data = await api.post<{ reservation: ReservationRecord }>('/reservations', payload)
    return data.reservation
  },

  async listReservations(): Promise<ReservationRecord[]> {
    const data = await api.get<{ reservations: ReservationRecord[] }>('/reservations')
    return data.reservations
  },
}