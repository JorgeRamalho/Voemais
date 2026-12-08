import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { FormErrors } from '../types'
import { SEARCH_TABS, type SearchMode } from '../constants/searchTabs'
import { bookingService, type FlightResult, type HotelResult } from '../services/booking.service'
import {
  todayISO,
  validateBarSearch,
  validateFlightSearch,
  validateHotelSearch,
  validatePasseioSearch,
  validateRentSearch,
  validateRestaurantSearch,
} from '../utils/validation'
import { FlightPassengersSelect } from '../components/FlightPassengersSelect'
import { FlightTripDateFields, FlightTripTypeBar } from '../components/FlightTripDateFields'
import { PlaceSuggestInput } from '../components/PlaceSuggestInput'
import { FlightRouteFields } from '../components/FlightRouteFields'
import { useAuth } from '../context/useAuth'
import { ApiError } from '../services/api/client'
import { usePageTitle } from '../utils/usePageTitle'

type IncomingSearch = {
  mode?: SearchMode
  origem?: string
  destino?: string
  dataIda?: string
  dataVolta?: string
  passageiros?: string
  classe?: string
  checkin?: string
  checkout?: string
  hospedes?: string
  retirada?: string
  devolucao?: string
  dataRetirada?: string
  dataDevolucao?: string
  data?: string
  pessoas?: string
  local?: string
  horario?: string
}

function readSearchState(state: unknown): IncomingSearch {
  if (!state || typeof state !== 'object') return {}
  return state as IncomingSearch
}

function searchModeFromState(state: unknown): SearchMode | null {
  const mode = (state as { mode?: SearchMode } | null)?.mode
  if (!mode) return null
  return SEARCH_TABS.some((tab) => tab.id === mode) ? mode : null
}

function searchModeFromSearch(search: string): SearchMode | null {
  const tipo = new URLSearchParams(search).get('tipo')
  if (!tipo) return null
  return SEARCH_TABS.some((tab) => tab.id === tipo) ? (tipo as SearchMode) : null
}

function resolveSearchMode(state: unknown, search: string): SearchMode {
  return searchModeFromState(state) ?? searchModeFromSearch(search) ?? 'flights'
}

function Booking() {
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const incoming = readSearchState(location.state)
  usePageTitle('Reservas — Voe Mais')
  const [mode, setMode] = useState<SearchMode>(
    () => resolveSearchMode(location.state, location.search),
  )
  const [searching, setSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [searchErrors, setSearchErrors] = useState<FormErrors>({})
  const [flights, setFlights] = useState<FlightResult[]>([])
  const [hotels, setHotels] = useState<HotelResult[]>([])
  const [reservedId, setReservedId] = useState<string | null>(null)
  const [reserveNotice, setReserveNotice] = useState('')
  const [reserveError, setReserveError] = useState('')
  const [reservingKey, setReservingKey] = useState<string | null>(null)
  const autoSearchDone = useRef(false)

  const minDate = todayISO()

  const [flightComVolta, setFlightComVolta] = useState(() => Boolean(incoming.dataVolta?.trim()))
  const focusVoltaOnShow = useRef(false)
  const [flightSearch, setFlightSearch] = useState({
    origem: incoming.origem || 'GRU',
    destino: incoming.destino || 'JFK',
    dataIda: incoming.dataIda || '',
    dataVolta: incoming.dataVolta || '',
    passageiros: incoming.passageiros || '',
  })

  const [hotelSearch, setHotelSearch] = useState({
    destino: incoming.checkin ? (incoming.destino || '') : (incoming.destino && incoming.mode === 'hotels' ? incoming.destino : 'Nova York'),
    checkin: incoming.checkin || '',
    checkout: incoming.checkout || '',
    hospedes: incoming.hospedes || '2',
  })

  const [rentSearch, setRentSearch] = useState({
    retirada: incoming.retirada || '',
    devolucao: incoming.devolucao || '',
    dataRetirada: incoming.dataRetirada || '',
    dataDevolucao: incoming.dataDevolucao || '',
  })

  const [tourSearch, setTourSearch] = useState({
    destino: incoming.mode === 'tours' ? (incoming.destino || '') : '',
    data: incoming.mode === 'tours' ? (incoming.data || '') : '',
    pessoas: incoming.mode === 'tours' ? (incoming.pessoas || '2') : '2',
  })

  const [barSearch, setBarSearch] = useState({
    local: incoming.mode === 'bars' ? (incoming.local || '') : '',
    data: incoming.mode === 'bars' ? (incoming.data || '') : '',
  })

  const [restaurantSearch, setRestaurantSearch] = useState({
    local: incoming.mode === 'restaurants' ? (incoming.local || '') : '',
    data: incoming.mode === 'restaurants' ? (incoming.data || '') : '',
    horario: incoming.horario || '19:00',
    pessoas: incoming.mode === 'restaurants' ? (incoming.pessoas || '2') : '2',
  })

  useEffect(() => {
    const fromNav = resolveSearchMode(location.state, location.search)
    let cancelled = false
    queueMicrotask(() => {
      if (!cancelled) setMode(fromNav)
    })
    return () => {
      cancelled = true
    }
  }, [location.state, location.search])

  const activeSubmitLabel = SEARCH_TABS.find(tab => tab.id === mode)?.submitLabel ?? 'Buscar'
  const activeTabLabel = SEARCH_TABS.find(tab => tab.id === mode)?.label ?? 'Serviço'

  const handleFlightChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFlightSearch(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (searchErrors[e.target.name]) setSearchErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const handleFlightRouteSwap = () => {
    setFlightSearch((prev) => ({ ...prev, origem: prev.destino, destino: prev.origem }))
    setSearchErrors((prev) => ({ ...prev, origem: '', destino: '' }))
  }

  const handleFlightTripTypeChange = (comVolta: boolean) => {
    if (comVolta && !flightComVolta) focusVoltaOnShow.current = true
    setFlightComVolta(comVolta)
    if (!comVolta) {
      setFlightSearch((prev) => ({ ...prev, dataVolta: '' }))
      setSearchErrors((prev) => ({ ...prev, dataVolta: '' }))
    }
  }

  const handleHotelChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setHotelSearch(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (searchErrors[e.target.name]) setSearchErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const handleRentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRentSearch(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (searchErrors[e.target.name]) setSearchErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const handleTourChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setTourSearch(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (searchErrors[e.target.name]) setSearchErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const handleBarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBarSearch(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (searchErrors[e.target.name]) setSearchErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const handleRestaurantChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setRestaurantSearch(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (searchErrors[e.target.name]) setSearchErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const validateSearchForMode = (): FormErrors => {
    switch (mode) {
      case 'flights':
        return validateFlightSearch({ ...flightSearch, comVolta: flightComVolta })
      case 'hotels':
        return validateHotelSearch(hotelSearch)
      case 'rent':
        return validateRentSearch(rentSearch)
      case 'tours':
        return validatePasseioSearch(tourSearch)
      case 'bars':
        return validateBarSearch(barSearch)
      case 'restaurants':
        return validateRestaurantSearch(restaurantSearch)
    }
  }

  const handleSearch = async () => {
    const errors = validateSearchForMode()
    if (Object.keys(errors).length > 0) { setSearchErrors(errors); setShowResults(false); return }

    setReservedId(null)
    setReserveNotice('')
    setReserveError('')
    setSearching(true)
    try {
      if (mode === 'flights') {
        setFlights(await bookingService.searchFlights({ ...flightSearch, classe: 'economica' }))
      } else if (mode === 'hotels') {
        setHotels(await bookingService.searchHotels(hotelSearch))
      } else {
        await new Promise(r => setTimeout(r, 600))
      }
      setShowResults(true)
    } finally {
      setSearching(false)
    }
  }

  useEffect(() => {
    if (autoSearchDone.current || !incoming.mode) return
    autoSearchDone.current = true
    queueMicrotask(() => {
      void handleSearch()
    })
    // A busca inicial usa o estado hidratado da navegação da home.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const reserveFlight = async (flightId: string) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/reservas' } })
      return
    }
    const flight = flights.find((item) => item.id === flightId)
    if (!flight) return
    setReservingKey(flightId)
    setReserveError('')
    try {
      const created = await bookingService.createReservation({
        kind: 'flight',
        title: `${flight.departure} → ${flight.arrival} · ${flight.airline}`,
        subtitle: `${flightSearch.origem} → ${flightSearch.destino}`,
        amountCents: Math.round(flight.price * 100),
        searchParams: { ...flightSearch, classe: 'economica', comVolta: flightComVolta },
        itemSnapshot: { ...flight } as Record<string, unknown>,
        travelDate: flightSearch.dataIda || null,
      })
      setReservedId(flightId)
      setReserveNotice(`Reserva ${created.referenceCode} confirmada e salva no seu histórico.`)
    } catch (error) {
      const message =
        error instanceof ApiError && error.status === 401
          ? 'Faça login para concluir a reserva.'
          : error instanceof Error
            ? error.message
            : 'Não foi possível concluir a reserva.'
      setReserveError(message)
    } finally {
      setReservingKey(null)
    }
  }

  const reserveHotel = async (hotelId: string) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/reservas' } })
      return
    }
    const hotel = hotels.find((item) => item.id === hotelId)
    if (!hotel) return
    setReservingKey(hotelId)
    setReserveError('')
    try {
      const created = await bookingService.createReservation({
        kind: 'hotel',
        title: hotel.name,
        subtitle: hotel.location,
        amountCents: Math.round(hotel.pricePerNight * 100),
        searchParams: hotelSearch,
        itemSnapshot: { ...hotel } as Record<string, unknown>,
        travelDate: hotelSearch.checkin || null,
      })
      setReservedId(hotelId)
      setReserveNotice(`Reserva ${created.referenceCode} confirmada e salva no seu histórico.`)
    } catch (error) {
      const message =
        error instanceof ApiError && error.status === 401
          ? 'Faça login para concluir a reserva.'
          : error instanceof Error
            ? error.message
            : 'Não foi possível concluir a reserva.'
      setReserveError(message)
    } finally {
      setReservingKey(null)
    }
  }

  const renderStars = (n: number) => '⭐'.repeat(n)

  const renderRating = (r: number) => {
    const full = Math.floor(r)
    const half = r % 1 >= 0.5
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0))
  }

  return (
    <main className="main-content" id="main-content">
      <section className="booking-hero">
        <div className="container">
          <div className="booking-hero-content">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }} aria-hidden="true">✈️</div>
            <h1>Reserve sua <span style={{ color: 'var(--color-accent)' }}>Viagem</span></h1>
            <p>Voos, hotéis, aluguel, passeios, bares e restaurantes em um só lugar</p>
            <div className="search-tabs" role="tablist" aria-label="Tipo de busca">
              {SEARCH_TABS.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  className={`search-tab ${mode === tab.id ? 'active' : ''}`}
                  onClick={() => { setMode(tab.id); setShowResults(false); setSearchErrors({}) }}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="search-box">
          {mode === 'flights' ? (
            <form onSubmit={(e) => { e.preventDefault(); handleSearch() }} noValidate className="flight-search-form">
              <div className={`search-box-grid search-box-grid--flights${flightComVolta ? ' has-volta' : ''}`}>
                <FlightRouteFields
                  idPrefix="booking"
                  origem={flightSearch.origem}
                  destino={flightSearch.destino}
                  errors={searchErrors}
                  onChange={handleFlightChange}
                  onSwap={handleFlightRouteSwap}
                />
                <FlightTripDateFields
                  idPrefix="booking"
                  comVolta={flightComVolta}
                  focusVoltaOnShowRef={focusVoltaOnShow}
                  dataIda={flightSearch.dataIda}
                  dataVolta={flightSearch.dataVolta}
                  minDate={minDate}
                  errors={searchErrors}
                  onChange={handleFlightChange}
                />
                <div className="form-group search-field">
                  <label className="form-label" htmlFor="booking-passageiros">Passageiros</label>
                  <FlightPassengersSelect
                    id="booking-passageiros"
                    name="passageiros"
                    value={flightSearch.passageiros}
                    onChange={handleFlightChange}
                    hasError={Boolean(searchErrors.passageiros)}
                  />
                  {searchErrors.passageiros && <span className="form-error">{searchErrors.passageiros}</span>}
                </div>
              </div>
              <div className="flight-search-footer">
                <FlightTripTypeBar
                  idPrefix="booking"
                  comVolta={flightComVolta}
                  onTripTypeChange={handleFlightTripTypeChange}
                />
                <button type="submit" className="btn btn-primary flight-search-submit" disabled={searching}>
                  {searching ? <><span className="spinner spinner-dark" /> Buscando...</> : 'Buscar Voos'}
                </button>
              </div>
            </form>
          ) : mode === 'hotels' ? (
            <form onSubmit={(e) => { e.preventDefault(); handleSearch() }} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-hotel-destino">Destino</label>
                  <PlaceSuggestInput
                    id="booking-hotel-destino"
                    name="destino"
                    value={hotelSearch.destino}
                    onChange={handleHotelChange}
                    placeholder="Cidade ou hotel"
                    hasError={Boolean(searchErrors.destino)}
                  />
                  {searchErrors.destino && <span className="form-error">{searchErrors.destino}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-checkin">Check-in</label>
                  <input type="date" id="booking-checkin" className={`form-input ${searchErrors.checkin ? 'error' : ''}`}
                    name="checkin" value={hotelSearch.checkin} min={minDate} onChange={handleHotelChange} />
                  {searchErrors.checkin && <span className="form-error">{searchErrors.checkin}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-checkout">Check-out</label>
                  <input type="date" id="booking-checkout" className={`form-input ${searchErrors.checkout ? 'error' : ''}`}
                    name="checkout" value={hotelSearch.checkout} min={hotelSearch.checkin || minDate} onChange={handleHotelChange} />
                  {searchErrors.checkout && <span className="form-error">{searchErrors.checkout}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-hospedes">Hóspedes</label>
                  <select id="booking-hospedes" className="form-select" name="hospedes" value={hotelSearch.hospedes} onChange={handleHotelChange}>
                    {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} {n === 1 ? 'hóspede' : 'hóspedes'}</option>)}
                  </select>
                </div>
              </div>
              <div className="search-box-actions">
                <button type="submit" className="btn btn-primary" disabled={searching}>
                  {searching ? <><span className="spinner spinner-dark" /> Buscando...</> : activeSubmitLabel}
                </button>
              </div>
            </form>
          ) : mode === 'rent' ? (
            <form onSubmit={(e) => { e.preventDefault(); handleSearch() }} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-rent-retirada">Retirada</label>
                  <input type="text" id="booking-rent-retirada" className={`form-input ${searchErrors.retirada ? 'error' : ''}`}
                    name="retirada" value={rentSearch.retirada} onChange={handleRentChange} placeholder="Cidade ou loja" />
                  {searchErrors.retirada && <span className="form-error">{searchErrors.retirada}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-rent-devolucao">Devolução</label>
                  <input type="text" id="booking-rent-devolucao" className={`form-input ${searchErrors.devolucao ? 'error' : ''}`}
                    name="devolucao" value={rentSearch.devolucao} onChange={handleRentChange} placeholder="Cidade ou loja" />
                  {searchErrors.devolucao && <span className="form-error">{searchErrors.devolucao}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-rent-dataRetirada">Data de retirada</label>
                  <input type="date" id="booking-rent-dataRetirada" className={`form-input ${searchErrors.dataRetirada ? 'error' : ''}`}
                    name="dataRetirada" value={rentSearch.dataRetirada} min={minDate} onChange={handleRentChange} />
                  {searchErrors.dataRetirada && <span className="form-error">{searchErrors.dataRetirada}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-rent-dataDevolucao">Data de devolução</label>
                  <input type="date" id="booking-rent-dataDevolucao" className={`form-input ${searchErrors.dataDevolucao ? 'error' : ''}`}
                    name="dataDevolucao" value={rentSearch.dataDevolucao} min={rentSearch.dataRetirada || minDate} onChange={handleRentChange} />
                  {searchErrors.dataDevolucao && <span className="form-error">{searchErrors.dataDevolucao}</span>}
                </div>
              </div>
              <div className="search-box-actions">
                <button type="submit" className="btn btn-primary" disabled={searching}>
                  {searching ? <><span className="spinner spinner-dark" /> Buscando...</> : activeSubmitLabel}
                </button>
              </div>
            </form>
          ) : mode === 'tours' ? (
            <form onSubmit={(e) => { e.preventDefault(); handleSearch() }} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-tour-destino">Destino</label>
                  <PlaceSuggestInput
                    id="booking-tour-destino"
                    name="destino"
                    value={tourSearch.destino}
                    onChange={handleTourChange}
                    placeholder="Cidade ou região"
                    hasError={Boolean(searchErrors.destino)}
                  />
                  {searchErrors.destino && <span className="form-error">{searchErrors.destino}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-tour-data">Data</label>
                  <input type="date" id="booking-tour-data" className={`form-input ${searchErrors.data ? 'error' : ''}`}
                    name="data" value={tourSearch.data} min={minDate} onChange={handleTourChange} />
                  {searchErrors.data && <span className="form-error">{searchErrors.data}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-tour-pessoas">Pessoas</label>
                  <select id="booking-tour-pessoas" className="form-select" name="pessoas" value={tourSearch.pessoas} onChange={handleTourChange}>
                    {[1,2,3,4,5,6,8,10].map(n => <option key={n} value={n}>{n} {n === 1 ? 'pessoa' : 'pessoas'}</option>)}
                  </select>
                </div>
              </div>
              <div className="search-box-actions">
                <button type="submit" className="btn btn-primary" disabled={searching}>
                  {searching ? <><span className="spinner spinner-dark" /> Buscando...</> : activeSubmitLabel}
                </button>
              </div>
            </form>
          ) : mode === 'bars' ? (
            <form onSubmit={(e) => { e.preventDefault(); handleSearch() }} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-bar-local">Cidade ou bairro</label>
                  <input type="text" id="booking-bar-local" className={`form-input ${searchErrors.local ? 'error' : ''}`}
                    name="local" value={barSearch.local} onChange={handleBarChange} placeholder="Onde você quer ir?" />
                  {searchErrors.local && <span className="form-error">{searchErrors.local}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-bar-data">Data</label>
                  <input type="date" id="booking-bar-data" className={`form-input ${searchErrors.data ? 'error' : ''}`}
                    name="data" value={barSearch.data} min={minDate} onChange={handleBarChange} />
                  {searchErrors.data && <span className="form-error">{searchErrors.data}</span>}
                </div>
              </div>
              <div className="search-box-actions">
                <button type="submit" className="btn btn-primary" disabled={searching}>
                  {searching ? <><span className="spinner spinner-dark" /> Buscando...</> : activeSubmitLabel}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); handleSearch() }} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-restaurant-local">Cidade ou bairro</label>
                  <input type="text" id="booking-restaurant-local" className={`form-input ${searchErrors.local ? 'error' : ''}`}
                    name="local" value={restaurantSearch.local} onChange={handleRestaurantChange} placeholder="Onde você quer jantar?" />
                  {searchErrors.local && <span className="form-error">{searchErrors.local}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-restaurant-data">Data</label>
                  <input type="date" id="booking-restaurant-data" className={`form-input ${searchErrors.data ? 'error' : ''}`}
                    name="data" value={restaurantSearch.data} min={minDate} onChange={handleRestaurantChange} />
                  {searchErrors.data && <span className="form-error">{searchErrors.data}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-restaurant-horario">Horário</label>
                  <input type="time" id="booking-restaurant-horario" className="form-input"
                    name="horario" value={restaurantSearch.horario} onChange={handleRestaurantChange} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="booking-restaurant-pessoas">Pessoas</label>
                  <select id="booking-restaurant-pessoas" className="form-select" name="pessoas" value={restaurantSearch.pessoas} onChange={handleRestaurantChange}>
                    {[1,2,3,4,5,6,8,10].map(n => <option key={n} value={n}>{n} {n === 1 ? 'pessoa' : 'pessoas'}</option>)}
                  </select>
                </div>
              </div>
              <div className="search-box-actions">
                <button type="submit" className="btn btn-primary" disabled={searching}>
                  {searching ? <><span className="spinner spinner-dark" /> Buscando...</> : activeSubmitLabel}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {showResults && (
        <section className="booking-results">
          <div className="container">
            {reservedId && (
              <div className="alert alert-success" role="status">
                <strong>Reserva pré-confirmada.</strong> Um consultor entra em contato para concluir o pedido {reservedId}.
              </div>
            )}
            {reserveNotice ? (
              <p className="alert alert-success" role="status">
                {reserveNotice}{' '}
                <Link to="/dashboard/atividade">Ver histórico</Link>
              </p>
            ) : null}
            {reserveError ? (
              <p className="form-error auth-form-banner" role="alert">
                {reserveError}
              </p>
            ) : null}
            {mode === 'flights' ? (
              <>
                <h2>Voos Encontrados <span className="status-badge active">{flights.length}</span></h2>
                <p>{flightSearch.origem} → {flightSearch.destino}</p>
                {flights.map(f => (
                  <div key={f.id} className="flight-card">
                    <div className="flight-card-airline">
                      <span style={{ fontSize: '1.5rem' }} aria-hidden="true">{f.icon}</span>
                      <span>{f.airline}</span>
                    </div>
                    <div className="flight-card-route">
                      <div className="flight-card-time">
                        <div className="time">{f.departureTime}</div>
                        <div className="airport">{f.departure}</div>
                      </div>
                      <div className="flight-card-duration">
                        <div className="line" />
                        <span className="duration-text">{f.duration}</span>
                        <span className="stops">{f.stops}</span>
                      </div>
                      <div className="flight-card-time">
                        <div className="time">{f.arrivalTime}</div>
                        <div className="airport">{f.arrival}</div>
                      </div>
                    </div>
                    <div className="flight-card-price">
                      <div className="price">R$ {f.price.toFixed(2).replace('.', ',')}</div>
                      <div className="price-note">
                        por pessoa
                        {Number(flightSearch.passageiros) > 1
                          ? ` · total R$ ${(f.price * Number(flightSearch.passageiros)).toFixed(2).replace('.', ',')}`
                          : ''}
                      </div>
                      <button
                        type="button"
                        className="btn btn-accent btn-sm"
                        disabled={reservedId === f.id || reservingKey === f.id}
                        onClick={() => void reserveFlight(f.id)}
                      >
                        {reservedId === f.id
                          ? 'Reservado'
                          : reservingKey === f.id
                            ? 'Salvando…'
                            : 'Reservar'}
                      </button>
                    </div>
                  </div>
                ))}
              </>
            ) : mode === 'hotels' ? (
              <>
                <h2>Hotéis Encontrados <span className="status-badge active">{hotels.length}</span></h2>
                <p>{hotelSearch.destino}</p>
                {hotels.length === 0 && (
                  <p>Nenhum hotel encontrado para {hotelSearch.destino}. Tente o nome da cidade, como São Paulo, Rio, Miami, Lisboa ou Nova York.</p>
                )}
                {hotels.map(h => (
                  <div key={h.id} className="hotel-card">
                    <div className="hotel-card-image" aria-hidden="true">{h.icon}</div>
                    <div className="hotel-card-info">
                      <h4>{h.name}</h4>
                      <div className="location">{h.location}</div>
                      <div className="rating">{renderRating(h.rating)} <strong>{h.rating}</strong></div>
                      <div>{renderStars(h.stars)}</div>
                      <div className="amenities">{h.amenities.map(a => <span key={a}>{a}</span>)}</div>
                    </div>
                    <div className="hotel-card-price">
                      <div className="price">R$ {h.pricePerNight.toFixed(2).replace('.', ',')}</div>
                      <div className="price-note">por noite</div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={reservedId === h.id || reservingKey === h.id}
                        onClick={() => void reserveHotel(h.id)}
                      >
                        {reservedId === h.id
                          ? 'Reservado'
                          : reservingKey === h.id
                            ? 'Salvando…'
                            : 'Reservar'}
                      </button>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="alert alert-success" style={{ padding: '2rem', textAlign: 'center' }}>
                <strong>Busca de {activeTabLabel} registrada!</strong>
                <p style={{ margin: '0.75rem 0 0', fontSize: '0.95rem' }}>
                  Em breve você verá ofertas de {activeTabLabel.toLowerCase()} aqui. Enquanto isso, explore voos e hotéis nas outras abas.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      <section style={{ padding: '4rem 0', background: 'var(--gradient-dark)', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>Pacotes Voe + Hotel</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '550px', margin: '0 auto 2rem' }}>
            Economize até <strong style={{ color: 'var(--color-accent)' }}>40%</strong> reservando voo e hotel juntos.
          </p>
          <Link to="/#planos" className="btn btn-accent btn-lg">Ver Pacotes</Link>
        </div>
      </section>
    </main>
  )
}

export default Booking
