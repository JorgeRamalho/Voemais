export type FlightResult = {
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

export type HotelResult = {
  id: string
  name: string
  icon: string
  location: string
  rating: number
  stars: number
  amenities: string[]
  pricePerNight: number
}

const MOCK_FLIGHTS: FlightResult[] = [
  { id: 'FL001', airline: 'VoeMais Air', icon: '✈️', departure: 'GRU', departureTime: '06:30', arrival: 'JFK', arrivalTime: '14:20', duration: '9h50', stops: 'Direto', price: 2490 },
  { id: 'FL002', airline: 'SkyWay', icon: '🛩️', departure: 'GRU', departureTime: '08:45', arrival: 'JFK', arrivalTime: '17:10', duration: '10h25', stops: '1 conexão', price: 1890 },
  { id: 'FL003', airline: 'VoeMais Air', icon: '✈️', departure: 'GRU', departureTime: '14:00', arrival: 'MIA', arrivalTime: '21:30', duration: '8h30', stops: 'Direto', price: 2150 },
  { id: 'FL004', airline: 'Global Lines', icon: '🌍', departure: 'GRU', departureTime: '22:15', arrival: 'LIS', arrivalTime: '11:40', duration: '9h25', stops: 'Direto', price: 3290 },
  { id: 'FL005', airline: 'Eagle Air', icon: '🦅', departure: 'GRU', departureTime: '07:00', arrival: 'MIA', arrivalTime: '15:50', duration: '9h50', stops: '1 conexão', price: 1670 },
  { id: 'FL006', airline: 'VoeMais Air', icon: '✈️', departure: 'CGH', departureTime: '09:30', arrival: 'SDU', arrivalTime: '10:45', duration: '1h15', stops: 'Direto', price: 420 },
]

const MOCK_HOTELS: HotelResult[] = [
  { id: 'HT001', name: 'Skyline Tower Hotel', icon: '🏨', location: 'Nova York, EUA', rating: 4.8, stars: 5, amenities: ['Wi-Fi', 'Piscina', 'Academia', 'Spa', 'Restaurante'], pricePerNight: 890 },
  { id: 'HT002', name: 'Beachfront Paradise', icon: '🏖️', location: 'Miami, EUA', rating: 4.5, stars: 4, amenities: ['Wi-Fi', 'Praia', 'Piscina', 'Bar'], pricePerNight: 520 },
  { id: 'HT003', name: 'Lisboa Heritage Inn', icon: '🏛️', location: 'Lisboa, Portugal', rating: 4.7, stars: 4, amenities: ['Wi-Fi', 'Café da manhã', 'Ar condicionado', 'Concierge'], pricePerNight: 380 },
  { id: 'HT004', name: 'Paulista Business Hotel', icon: '🏢', location: 'São Paulo, Brasil', rating: 4.3, stars: 3, amenities: ['Wi-Fi', 'Academia', 'Estacionamento', 'Café da manhã'], pricePerNight: 260 },
  { id: 'HT005', name: 'Copacabana Palace Resort', icon: '🌊', location: 'Rio de Janeiro, Brasil', rating: 4.9, stars: 5, amenities: ['Wi-Fi', 'Praia', 'Piscina', 'Spa', 'Restaurante', 'Bar'], pricePerNight: 1200 },
]

const CITY_CODES: Record<string, string> = {
  'sao paulo': 'GRU',
  sp: 'GRU',
  guarulhos: 'GRU',
  congonhas: 'CGH',
  'rio de janeiro': 'GIG',
  rio: 'GIG',
  recife: 'REC',
  miami: 'MIA',
  'nova york': 'JFK',
  lisboa: 'LIS',
  brasilia: 'BSB',
  salvador: 'SSA',
}

function fold(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

export function resolveAirportCode(value: string, fallback = ''): string {
  const clean = value.trim()
  if (!clean) return fallback
  const inParens = clean.match(/\(([A-Za-z]{3})\)/)
  if (inParens) return inParens[1].toUpperCase()
  if (/^[A-Za-z]{3}$/.test(clean)) return clean.toUpperCase()
  const key = fold(clean.replace(/\(.*\)/, '').trim())
  for (const [name, code] of Object.entries(CITY_CODES)) {
    if (key === name || key.startsWith(name)) return code
  }
  return clean.slice(0, 3).toUpperCase()
}

function passengerMultiplier(passageiros: string): number {
  const n = Number.parseInt(passageiros, 10)
  if (Number.isFinite(n) && n > 0) return Math.min(n, 9)
  return 1
}

export function searchFlights(params: {
  origem: string
  destino: string
  dataIda: string
  dataVolta?: string
  passageiros?: string
  classe?: string
}): FlightResult[] {
  const origin = resolveAirportCode(params.origem, 'GRU')
  const destination = resolveAirportCode(params.destino, 'GIG')
  const mult = passengerMultiplier(params.passageiros ?? '1')
  const roundTrip = Boolean(params.dataVolta?.trim())
  const classFactor = params.classe === 'executiva' ? 1.65 : 1

  return MOCK_FLIGHTS.map((flight, index) => {
    const routeBump =
      origin !== flight.departure || destination !== flight.arrival ? index * 37 : 0
    const base = flight.price + routeBump
    const adjusted = Math.round(base * classFactor * (roundTrip ? 0.92 : 1))
    return {
      ...flight,
      departure: origin,
      arrival: destination,
      price: Math.round(adjusted * mult),
    }
  })
}

export function searchHotels(params: { destino: string }): HotelResult[] {
  const query = fold(params.destino)
  if (!query) return MOCK_HOTELS
  const filtered = MOCK_HOTELS.filter(
    (h) => fold(h.location).includes(query) || fold(h.name).includes(query),
  )
  return filtered.length ? filtered : MOCK_HOTELS
}