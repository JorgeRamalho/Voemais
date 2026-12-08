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
}