import { useEffect, useRef, useState, useLayoutEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { FormErrors } from '../types'
import Carousel from '../components/Carousel'
import { useMediaQuery } from '../hooks/useMediaQuery'
import PlanosSection from '../components/PlanosSection'
import PromoBanner from '../components/PromoBanner'
import CadastroSection from '../components/CadastroSection'
import { bookingService } from '../services/booking.service'
import { SEARCH_TABS, type SearchMode } from '../constants/searchTabs'
import { HOME_QUEM_SOMOS_TEASER } from '../data/aboutVoeMais'
import { HOME_SEARCH_ID } from '../data/siteMap'
import { scrollToHomeSearchWhenReady } from '../utils/scrollToHomeSearch'
import { scrollToElementWhenReady } from '../utils/scrollToSection'
import { scrollToTopReliable } from '../utils/scrollToTopReliable'
import { FlightPassengersSelect } from '../components/FlightPassengersSelect'
import { FlightTripDateFields, FlightTripTypeBar } from '../components/FlightTripDateFields'
import { PlaceSuggestInput } from '../components/PlaceSuggestInput'
import { FlightRouteFields } from '../components/FlightRouteFields'
import DestinationDealsSection from '../components/DestinationDealsSection'
import { usePageTitle } from '../utils/usePageTitle'
import {
  todayISO,
  validateBarSearch,
  validateFlightSearch,
  validateHotelSearch,
  validatePasseioSearch,
  validateRentSearch,
  validateRestaurantSearch,
} from '../utils/validation'

const features = [
  { icon: '✈️', bg: 'blue', title: 'Voos nacionais e internacionais', desc: 'Busque passagens com ida simples ou ida e volta em poucos cliques.' },
  { icon: '🏨', bg: 'teal', title: 'Hotéis e hospedagem', desc: 'Combine sua passagem com estadia nos principais destinos.' },
  { icon: '🚗', bg: 'green', title: 'Carros e transfers', desc: 'Retire e devolva no aeroporto ou no centro da cidade.' },
  { icon: '🗺️', bg: 'purple', title: 'Passeios e experiências', desc: 'Tours, atrações e roteiros para aproveitar cada destino.' },
  { icon: '🛂', bg: 'gold', title: 'Conta segura', desc: 'Dados protegidos e conformidade com a LGPD em todo o portal.' },
  { icon: '📞', bg: 'blue', title: 'Atendimento dedicado', desc: 'Suporte humano quando você precisar, do planejamento ao embarque.' },
]

function searchModeFromSearch(search: string): SearchMode | null {
  const tipo = new URLSearchParams(search).get('tipo')
  if (!tipo) return null
  return SEARCH_TABS.some((tab) => tab.id === tipo) ? (tipo as SearchMode) : null
}

function Home() {
  const navigate = useNavigate()
  const location = useLocation()
  usePageTitle('Voe Mais — Sua jornada começa aqui')
  const showHeroCarousel = useMediaQuery('(min-width: 769px)')
  const [mode, setMode] = useState<SearchMode>(() => searchModeFromSearch(location.search) ?? 'flights')
  const [syncedSearch, setSyncedSearch] = useState(location.search)
  const [searching, setSearching] = useState(false)
  const [searchErrors, setSearchErrors] = useState<FormErrors>({})

  const [flightComVolta, setFlightComVolta] = useState(false)
  const focusVoltaOnShow = useRef(false)
  const homeBootKeyRef = useRef<string | null>(null)
  const [flightSearch, setFlightSearch] = useState({
    origem: '', destino: '', dataIda: '', dataVolta: '', passageiros: '',
  })

  const [hotelSearch, setHotelSearch] = useState({
    destino: '', checkin: '', checkout: '', hospedes: '2',
  })

  const [rentSearch, setRentSearch] = useState({
    retirada: '', devolucao: '', dataRetirada: '', dataDevolucao: '',
  })

  const [tourSearch, setTourSearch] = useState({
    destino: '', data: '', pessoas: '2',
  })

  const [barSearch, setBarSearch] = useState({
    local: '', data: '',
  })

  const [restaurantSearch, setRestaurantSearch] = useState({
    local: '', data: '', horario: '19:00', pessoas: '2',
  })

  if (syncedSearch !== location.search) {
    setSyncedSearch(location.search)
    const fromQuery = searchModeFromSearch(location.search)
    if (fromQuery) {
      setMode(fromQuery)
      setSearchErrors({})
    }
  }

  const minDate = todayISO()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const hashId = location.hash.replace(/^#/, '')
    const fromQuery = searchModeFromSearch(location.search)

    if (homeBootKeyRef.current === null) {
      homeBootKeyRef.current = location.key
      if (location.hash || location.search) {
        window.history.replaceState(null, '', '/')
      }
      return scrollToTopReliable('auto')
    }

    if (location.key === homeBootKeyRef.current) {
      return
    }

    homeBootKeyRef.current = location.key

    if (hashId === 'cadastro') {
      window.history.replaceState(null, '', '/')
      return scrollToTopReliable('auto')
    }

    if (hashId === HOME_SEARCH_ID || fromQuery) {
      return scrollToHomeSearchWhenReady('smooth')
    }

    if (hashId) {
      return scrollToElementWhenReady(hashId, 'smooth')
    }
  }, [location.pathname, location.search, location.hash, location.key])

  useEffect(() => {
    const st = location.state as { mode?: SearchMode; destino?: string; origem?: string } | null
    if (!st) return
    if (st.mode) {
      setMode(st.mode)
      setSearchErrors({})
    }
    if (st.destino) {
      if (st.mode === 'hotels') {
        setHotelSearch((prev) => ({ ...prev, destino: st.destino! }))
      } else if (st.mode === 'tours') {
        setTourSearch((prev) => ({ ...prev, destino: st.destino! }))
      } else {
        setFlightSearch((prev) => ({ ...prev, destino: st.destino! }))
      }
    }
    if (st.origem) {
      setFlightSearch((prev) => ({ ...prev, origem: st.origem! }))
    }
  }, [location.state])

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

  const searchPayloadForMode = () => {
    switch (mode) {
      case 'flights':
        return flightSearch
      case 'hotels':
        return hotelSearch
      case 'rent':
        return rentSearch
      case 'tours':
        return tourSearch
      case 'bars':
        return barSearch
      case 'restaurants':
        return restaurantSearch
    }
  }

  const activeSubmitLabel = SEARCH_TABS.find(tab => tab.id === mode)?.submitLabel ?? 'Buscar'

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    const errors = validateSearchForMode()
    if (Object.keys(errors).length > 0) { setSearchErrors(errors); return }

    setSearching(true)
    try {
      if (mode === 'flights') {
        await bookingService.searchFlights({ ...flightSearch, classe: 'economica' })
      } else if (mode === 'hotels') {
        await bookingService.searchHotels(hotelSearch)
      } else {
        await new Promise(r => setTimeout(r, 600))
      }
      navigate('/reservas', { state: { mode, ...searchPayloadForMode() } })
    } finally {
      setSearching(false)
    }
  }

  return (
    <main className="main-content" id="main-content">
      <section
        className="home-hero"
        aria-label={showHeroCarousel ? 'Busca com destinos em destaque' : 'Busca de viagem'}
      >
        {showHeroCarousel ? <Carousel /> : null}

        <div className="container search-box-overlap">
        <div className="search-box" id="busca">
          <div className="home-search-intro">
            <h1 className="home-search-title">
              Encontre voos, tudo o que você precisa para a sua viagem esta aqui
            </h1>
            <p className="home-search-subtitle">
              Compare opções, reservas, rent car, bares, com a VoeMais — sua jornada começa aqui ao infinito e além.
            </p>
          </div>
          <div className="search-tabs-row" role="tablist" aria-label="Tipo de busca">
            {SEARCH_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`search-tab-${tab.id}`}
                aria-selected={mode === tab.id}
                onClick={() => { setMode(tab.id); setSearchErrors({}) }}
                className={`search-tab-btn ${mode === tab.id ? 'active' : ''}`}
              >
                <span aria-hidden="true">{tab.icon}</span> {tab.label}
              </button>
            ))}
          </div>

          {mode === 'flights' ? (
            <form onSubmit={handleSearch} noValidate className="flight-search-form">
              <div className={`search-box-grid search-box-grid--flights${flightComVolta ? ' has-volta' : ''}`}>
                <FlightRouteFields
                  idPrefix="flight"
                  origem={flightSearch.origem}
                  destino={flightSearch.destino}
                  errors={searchErrors}
                  onChange={handleFlightChange}
                  onSwap={handleFlightRouteSwap}
                />
                <FlightTripDateFields
                  idPrefix="flight"
                  comVolta={flightComVolta}
                  focusVoltaOnShowRef={focusVoltaOnShow}
                  dataIda={flightSearch.dataIda}
                  dataVolta={flightSearch.dataVolta}
                  minDate={minDate}
                  errors={searchErrors}
                  onChange={handleFlightChange}
                />
                <div className="form-group search-field">
                  <label className="form-label" htmlFor="flight-passageiros">Passageiros</label>
                  <FlightPassengersSelect
                    id="flight-passageiros"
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
                  idPrefix="flight"
                  comVolta={flightComVolta}
                  onTripTypeChange={handleFlightTripTypeChange}
                />
                <button type="submit" className="btn btn-primary flight-search-submit" disabled={searching}>
                  {searching ? <><span className="spinner spinner-dark" /> Buscando...</> : 'Buscar Voos'}
                </button>
              </div>
            </form>
          ) : mode === 'hotels' ? (
            <form onSubmit={handleSearch} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-destino">Destino</label>
                  <PlaceSuggestInput
                    id="hotel-destino"
                    name="destino"
                    value={hotelSearch.destino}
                    onChange={handleHotelChange}
                    placeholder="Cidade ou hotel"
                    hasError={Boolean(searchErrors.destino)}
                  />
                  {searchErrors.destino && <span className="form-error">{searchErrors.destino}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-checkin">Check-in</label>
                  <input type="date" id="hotel-checkin" className={`form-input ${searchErrors.checkin ? 'error' : ''}`}
                    name="checkin" value={hotelSearch.checkin} min={minDate} onChange={handleHotelChange} />
                  {searchErrors.checkin && <span className="form-error">{searchErrors.checkin}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-checkout">Check-out</label>
                  <input type="date" id="hotel-checkout" className={`form-input ${searchErrors.checkout ? 'error' : ''}`}
                    name="checkout" value={hotelSearch.checkout} min={hotelSearch.checkin || minDate} onChange={handleHotelChange} />
                  {searchErrors.checkout && <span className="form-error">{searchErrors.checkout}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-hospedes">Hóspedes</label>
                  <select id="hotel-hospedes" className="form-select" name="hospedes" value={hotelSearch.hospedes} onChange={handleHotelChange}>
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
            <form onSubmit={handleSearch} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="rent-retirada">Retirada</label>
                  <input type="text" id="rent-retirada" className={`form-input ${searchErrors.retirada ? 'error' : ''}`}
                    name="retirada" value={rentSearch.retirada} onChange={handleRentChange} placeholder="Cidade ou loja" />
                  {searchErrors.retirada && <span className="form-error">{searchErrors.retirada}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="rent-devolucao">Devolução</label>
                  <input type="text" id="rent-devolucao" className={`form-input ${searchErrors.devolucao ? 'error' : ''}`}
                    name="devolucao" value={rentSearch.devolucao} onChange={handleRentChange} placeholder="Cidade ou loja" />
                  {searchErrors.devolucao && <span className="form-error">{searchErrors.devolucao}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="rent-dataRetirada">Data de retirada</label>
                  <input type="date" id="rent-dataRetirada" className={`form-input ${searchErrors.dataRetirada ? 'error' : ''}`}
                    name="dataRetirada" value={rentSearch.dataRetirada} min={minDate} onChange={handleRentChange} />
                  {searchErrors.dataRetirada && <span className="form-error">{searchErrors.dataRetirada}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="rent-dataDevolucao">Data de devolução</label>
                  <input type="date" id="rent-dataDevolucao" className={`form-input ${searchErrors.dataDevolucao ? 'error' : ''}`}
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
            <form onSubmit={handleSearch} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="tour-destino">Destino</label>
                  <PlaceSuggestInput
                    id="tour-destino"
                    name="destino"
                    value={tourSearch.destino}
                    onChange={handleTourChange}
                    placeholder="Cidade ou região"
                    hasError={Boolean(searchErrors.destino)}
                  />
                  {searchErrors.destino && <span className="form-error">{searchErrors.destino}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="tour-data">Data</label>
                  <input type="date" id="tour-data" className={`form-input ${searchErrors.data ? 'error' : ''}`}
                    name="data" value={tourSearch.data} min={minDate} onChange={handleTourChange} />
                  {searchErrors.data && <span className="form-error">{searchErrors.data}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="tour-pessoas">Pessoas</label>
                  <select id="tour-pessoas" className="form-select" name="pessoas" value={tourSearch.pessoas} onChange={handleTourChange}>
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
            <form onSubmit={handleSearch} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="bar-local">Cidade ou bairro</label>
                  <input type="text" id="bar-local" className={`form-input ${searchErrors.local ? 'error' : ''}`}
                    name="local" value={barSearch.local} onChange={handleBarChange} placeholder="Onde você quer ir?" />
                  {searchErrors.local && <span className="form-error">{searchErrors.local}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="bar-data">Data</label>
                  <input type="date" id="bar-data" className={`form-input ${searchErrors.data ? 'error' : ''}`}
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
            <form onSubmit={handleSearch} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="restaurant-local">Cidade ou bairro</label>
                  <input type="text" id="restaurant-local" className={`form-input ${searchErrors.local ? 'error' : ''}`}
                    name="local" value={restaurantSearch.local} onChange={handleRestaurantChange} placeholder="Onde você quer jantar?" />
                  {searchErrors.local && <span className="form-error">{searchErrors.local}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="restaurant-data">Data</label>
                  <input type="date" id="restaurant-data" className={`form-input ${searchErrors.data ? 'error' : ''}`}
                    name="data" value={restaurantSearch.data} min={minDate} onChange={handleRestaurantChange} />
                  {searchErrors.data && <span className="form-error">{searchErrors.data}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="restaurant-horario">Horário</label>
                  <input type="time" id="restaurant-horario" className="form-input"
                    name="horario" value={restaurantSearch.horario} onChange={handleRestaurantChange} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="restaurant-pessoas">Pessoas</label>
                  <select id="restaurant-pessoas" className="form-select" name="pessoas" value={restaurantSearch.pessoas} onChange={handleRestaurantChange}>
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
      </section>

      <DestinationDealsSection />

      <section className="home-brand-hero" aria-labelledby="home-brand-hero-title">
        <div className="container">
          <div className="hero-content">
            <h2 id="home-brand-hero-title" className="animate-fade-in-up hero-title">
              Voe<span className="highlight hero-space">Mais</span> Alto, Voe<span className="highlight hero-space">Mais</span> Longe
            </h2>
            <p className="animate-fade-in-up stagger-2 home-brand-hero-lead">
              Assine um plano, acumule benefícios e tenha suporte prioritário nas suas próximas reservas.
            </p>
            <div className="hero-actions animate-fade-in-up stagger-3">
              <Link to="/cadastro" className="btn btn-accent btn-lg">Cadastre-se Grátis</Link>
              <Link to="/login" className="btn btn-outline btn-lg home-brand-hero-outline">Já tenho conta</Link>
            </div>
            <div className="hero-stats animate-fade-in-up stagger-4">
              <div className="hero-stat"><div className="hero-stat-number">50K+</div><div className="hero-stat-label">Usuários</div></div>
              <div className="hero-stat"><div className="hero-stat-number">15K+</div><div className="hero-stat-label">Voos Realizados</div></div>
              <div className="hero-stat"><div className="hero-stat-number">98%</div><div className="hero-stat-label">Satisfação</div></div>
            </div>
          </div>
        </div>
        <div className="home-brand-hero-glow" aria-hidden="true" />
      </section>

      <section className="features" id="recursos">
        <div className="container">
          <div className="features-header">
            <h2 className="text-gradient">Tudo para sua viagem</h2>
            <p>Busca, reserva e acompanhamento em um portal feito para quem viaja mais.</p>
          </div>
          <div className="features-grid">
            {features.map((feat, i) => (
              <div key={feat.title} className="card card-highlight animate-fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className={`card-icon ${feat.bg}`} aria-hidden="true">{feat.icon}</div>
                <h3>{feat.title}</h3>
                <p>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PromoBanner />

      <PlanosSection />

      <section style={{ padding: '5rem 0', background: 'var(--color-primary)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="container">
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>Pronto para viajar? <span aria-hidden="true">✈️</span></h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '36rem', margin: '0 auto 2rem', fontSize: '1.125rem' }}>
            {HOME_QUEM_SOMOS_TEASER}
          </p>
          <Link to="/sobre" className="btn btn-accent btn-lg">Quem Somos</Link>
        </div>
      </section>

      <CadastroSection />
    </main>
  )
}

export default Home
