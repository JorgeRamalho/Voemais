import { resolveAirportCode } from '../data/places'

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

const mockFlights: FlightResult[] = [
  { id: 'FL001', airline: 'VoeMais Air', icon: '✈️', departure: 'GRU', departureTime: '06:30', arrival: 'JFK', arrivalTime: '14:20', duration: '9h50', stops: 'Direto', price: 2490 },
  { id: 'FL002', airline: 'SkyWay', icon: '🛩️', departure: 'GRU', departureTime: '08:45', arrival: 'JFK', arrivalTime: '17:10', duration: '10h25', stops: '1 conexão', price: 1890 },
  { id: 'FL003', airline: 'VoeMais Air', icon: '✈️', departure: 'GRU', departureTime: '14:00', arrival: 'MIA', arrivalTime: '21:30', duration: '8h30', stops: 'Direto', price: 2150 },
  { id: 'FL004', airline: 'Global Lines', icon: '🌍', departure: 'GRU', departureTime: '22:15', arrival: 'LIS', arrivalTime: '11:40', duration: '9h25', stops: 'Direto', price: 3290 },
  { id: 'FL005', airline: 'Eagle Air', icon: '🦅', departure: 'GRU', departureTime: '07:00', arrival: 'MIA', arrivalTime: '15:50', duration: '9h50', stops: '1 conexão', price: 1670 },
  { id: 'FL006', airline: 'VoeMais Air', icon: '✈️', departure: 'CGH', departureTime: '09:30', arrival: 'SDU', arrivalTime: '10:45', duration: '1h15', stops: 'Direto', price: 420 },
]

const mockHotels: HotelResult[] = [
  { id: 'HT001', name: 'Skyline Tower Hotel', icon: '🏨', location: 'Nova York, EUA', rating: 4.8, stars: 5, amenities: ['Wi-Fi', 'Piscina', 'Academia', 'Spa', 'Restaurante'], pricePerNight: 890 },
  { id: 'HT002', name: 'Beachfront Paradise', icon: '🏖️', location: 'Miami, EUA', rating: 4.5, stars: 4, amenities: ['Wi-Fi', 'Praia', 'Piscina', 'Bar'], pricePerNight: 520 },
  { id: 'HT003', name: 'Lisboa Heritage Inn', icon: '🏛️', location: 'Lisboa, Portugal', rating: 4.7, stars: 4, amenities: ['Wi-Fi', 'Café da manhã', 'Ar condicionado', 'Concierge'], pricePerNight: 380 },
  { id: 'HT004', name: 'Paulista Business Hotel', icon: '🏢', location: 'São Paulo, Brasil', rating: 4.3, stars: 3, amenities: ['Wi-Fi', 'Academia', 'Estacionamento', 'Café da manhã'], pricePerNight: 260 },
  { id: 'HT005', name: 'Copacabana Palace Resort', icon: '🌊', location: 'Rio de Janeiro, Brasil', rating: 4.9, stars: 5, amenities: ['Wi-Fi', 'Praia', 'Piscina', 'Spa', 'Restaurante', 'Bar'], pricePerNight: 1200 },
]

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

function fold(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

function airportCode(value: string, fallback: string): string {
  return resolveAirportCode(value, fallback)
}

export const bookingService = {
  async searchFlights(params: FlightSearchParams): Promise<FlightResult[]> {
    await delay(900)
    const origin = airportCode(params.origem, '')
    const destination = airportCode(params.destino, '')
    return mockFlights.map((f) => ({
      ...f,
      departure: origin || f.departure,
      arrival: destination || f.arrival,
    }))
  },

  async searchHotels(params: HotelSearchParams): Promise<HotelResult[]> {
    await delay(900)
    const query = fold(params.destino)
    if (!query) return mockHotels
    return mockHotels.filter((h) => fold(h.location).includes(query) || fold(h.name).includes(query))
  },

  async submitContact(data: { nome: string; email: string; mensagem: string }): Promise<void> {
    await delay(600)
    if (!data.nome || !data.email || !data.mensagem) {
      throw new Error('Preencha todos os campos obrigatórios')
    }
  },
}
