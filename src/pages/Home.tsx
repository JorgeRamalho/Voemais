import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { FormErrors } from '../types'
import Logo from '../components/Logo'
import Carousel from '../components/Carousel'
import PlanosSection from '../components/PlanosSection'
import ContatoSection from '../components/ContatoSection'
import LegalConsentBanner from '../components/LegalConsentBanner'
import { bookingService } from '../services/booking.service'
import { SEARCH_TABS, type SearchMode } from '../constants/searchTabs'
import {
  todayISO,
  validateBarSearch,
  validateFlightSearch,
  validateHotelSearch,
  validatePasseioSearch,
  validateQuickRegister,
  validateRentSearch,
  validateRestaurantSearch,
} from '../utils/validation'

const features = [
  { icon: '🛩️', bg: 'blue', title: 'Cadastro Simplificado', desc: 'Matrícula rápida e intuitiva. Preencha seus dados em poucos minutos e comece a voar.' },
  { icon: '🛂', bg: 'teal', title: 'Segurança Total', desc: 'Seus dados protegidos com criptografia de ponta a ponta. Conformidade com a LGPD.' },
  { icon: '📈', bg: 'green', title: 'Painel Completo', desc: 'Acompanhe seus voos, histórico, milhas e muito mais em um só lugar.' },
  { icon: '💎', bg: 'gold', title: 'Planos Flexíveis', desc: 'Do básico ao premium. Escolha o plano que se adapta ao seu estilo de voar.' },
  { icon: '🗺️', bg: 'purple', title: 'Destinos Globais', desc: 'Conecte-se com os principais aeroportos nacionais e internacionais.' },
  { icon: '🎧', bg: 'blue', title: 'Suporte 24h', desc: 'Equipe dedicada pronta para ajudar você em qualquer momento da jornada.' },
]

function Home() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<SearchMode>('flights')
  const [searching, setSearching] = useState(false)
  const [searchErrors, setSearchErrors] = useState<FormErrors>({})

  const [flightSearch, setFlightSearch] = useState({
    origem: '', destino: '', dataIda: '', dataVolta: '', passageiros: '1', classe: 'economica',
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

  const [cadastro, setCadastro] = useState({
    nome: '', email: '', telefone: '', dataNascimento: '', cidade: '',
  })
  const [cadastroErrors, setCadastroErrors] = useState<FormErrors>({})
  const [cadastroEnviado, setCadastroEnviado] = useState(false)

  const minDate = todayISO()

  const handleFlightChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFlightSearch(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (searchErrors[e.target.name]) setSearchErrors(prev => ({ ...prev, [e.target.name]: '' }))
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
        return validateFlightSearch(flightSearch)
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

  const handleCadastroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCadastro(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (cadastroErrors[e.target.name]) setCadastroErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const handleCadastroSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errors = validateQuickRegister(cadastro)
    if (Object.keys(errors).length > 0) { setCadastroErrors(errors); return }
    await new Promise(r => setTimeout(r, 600))
    setCadastroEnviado(true)
    setTimeout(() => navigate('/cadastro'), 1500)
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    const errors = validateSearchForMode()
    if (Object.keys(errors).length > 0) { setSearchErrors(errors); return }

    setSearching(true)
    try {
      if (mode === 'flights') {
        await bookingService.searchFlights(flightSearch)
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
      <Carousel />

      <LegalConsentBanner />

      <div className="container search-box-overlap">
        <div className="search-box">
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
            <form onSubmit={handleSearch} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="flight-origem">Origem</label>
                  <input type="text" id="flight-origem" className={`form-input ${searchErrors.origem ? 'error' : ''}`}
                    name="origem" value={flightSearch.origem} onChange={handleFlightChange} placeholder="Cidade ou aeroporto" />
                  {searchErrors.origem && <span className="form-error">{searchErrors.origem}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="flight-destino">Destino</label>
                  <input type="text" id="flight-destino" className={`form-input ${searchErrors.destino ? 'error' : ''}`}
                    name="destino" value={flightSearch.destino} onChange={handleFlightChange} placeholder="Cidade ou aeroporto" />
                  {searchErrors.destino && <span className="form-error">{searchErrors.destino}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="flight-dataIda">Ida</label>
                  <input type="date" id="flight-dataIda" className={`form-input ${searchErrors.dataIda ? 'error' : ''}`}
                    name="dataIda" value={flightSearch.dataIda} min={minDate} onChange={handleFlightChange} />
                  {searchErrors.dataIda && <span className="form-error">{searchErrors.dataIda}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="flight-dataVolta">Volta</label>
                  <input type="date" id="flight-dataVolta" className={`form-input ${searchErrors.dataVolta ? 'error' : ''}`}
                    name="dataVolta" value={flightSearch.dataVolta} min={flightSearch.dataIda || minDate} onChange={handleFlightChange} />
                  {searchErrors.dataVolta && <span className="form-error">{searchErrors.dataVolta}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="flight-passageiros">Passageiros</label>
                  <select id="flight-passageiros" className="form-select" name="passageiros" value={flightSearch.passageiros} onChange={handleFlightChange}>
                    {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} {n === 1 ? 'passageiro' : 'passageiros'}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="flight-classe">Classe</label>
                  <select id="flight-classe" className="form-select" name="classe" value={flightSearch.classe} onChange={handleFlightChange}>
                    <option value="economica">Econômica</option>
                    <option value="executiva">Executiva</option>
                    <option value="primeira">Primeira Classe</option>
                  </select>
                </div>
              </div>
              <div className="search-box-actions">
                <button type="submit" className="btn btn-primary" disabled={searching}>
                  {searching ? <><span className="spinner spinner-dark" /> Buscando...</> : 'Buscar Voos'}
                </button>
              </div>
            </form>
          ) : mode === 'hotels' ? (
            <form onSubmit={handleSearch} noValidate>
              <div className="search-box-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="hotel-destino">Destino</label>
                  <input type="text" id="hotel-destino" className={`form-input ${searchErrors.destino ? 'error' : ''}`}
                    name="destino" value={hotelSearch.destino} onChange={handleHotelChange} placeholder="Cidade ou hotel" />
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
                  <input type="text" id="tour-destino" className={`form-input ${searchErrors.destino ? 'error' : ''}`}
                    name="destino" value={tourSearch.destino} onChange={handleTourChange} placeholder="Cidade ou região" />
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

      <section className="hero" style={{ padding: 'var(--space-12) 0' }}>
        <div className="container">
          <div className="hero-content" style={{ maxWidth: '100%', textAlign: 'center', margin: '0 auto' }}>
            <div className="hero-emoji animate-fade-in-up" aria-hidden="true">🛩️</div>
            <h1 className="animate-fade-in-up hero-title">
              Voe<span className="highlight hero-space">Mais</span> Alto, Voe<span className="highlight hero-space">Mais</span> Longe <span aria-hidden="true">🌅</span>
            </h1>
            <p className="animate-fade-in-up stagger-2" style={{ margin: '0 auto 1.5rem', maxWidth: '550px' }}>
              Sua jornada começa aqui. Cadastre-se em segundos e tenha acesso ao melhor portal de aviação com recursos exclusivos para você.
            </p>
            <div className="hero-actions animate-fade-in-up stagger-3" style={{ justifyContent: 'center' }}>
              <Link to="/cadastro" className="btn btn-accent btn-lg">Cadastre-se Grátis</Link>
              <Link to="/login" className="btn btn-outline btn-lg" style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'white' }}>Já tenho conta</Link>
            </div>
            <div className="hero-stats animate-fade-in-up stagger-4" style={{ justifyContent: 'center' }}>
              <div className="hero-stat"><div className="hero-stat-number">50K+</div><div className="hero-stat-label">Usuários</div></div>
              <div className="hero-stat"><div className="hero-stat-number">15K+</div><div className="hero-stat-label">Voos Realizados</div></div>
              <div className="hero-stat"><div className="hero-stat-number">98%</div><div className="hero-stat-label">Satisfação</div></div>
            </div>
          </div>
        </div>
        <div className="hero-decoration" />
      </section>

      <section style={{ padding: '3rem 0 2rem', background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border-light)' }}>
        <div className="container"><Logo size="lg" /></div>
      </section>

      <section className="features" id="recursos">
        <div className="container">
          <div className="features-header">
            <span className="section-emoji" aria-hidden="true">✈️</span>
            <h2 className="text-gradient">Tudo que você precisa</h2>
            <p>Do cadastro ao embarque, oferecemos a melhor experiência para sua jornada.</p>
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

      <PlanosSection />

      <section style={{ padding: '5rem 0', background: 'var(--color-primary)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="container">
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>Vamos embarcar? <span aria-hidden="true">🚀</span></h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '500px', margin: '0 auto 2rem', fontSize: '1.125rem' }}>
            Cadastre-se agora e descubra um novo jeito de voar.
          </p>
          <Link to="/cadastro" className="btn btn-accent btn-lg">Criar Conta Gratuita</Link>
        </div>
      </section>

      <section className="quick-register">
        <div className="container">
          <div className="quick-register-inner">
            <div className="quick-register-info">
              <h2><span aria-hidden="true">📝</span> Cadastre-se grátis</h2>
              <p>Preencha seus dados básicos e comece a aproveitar todos os benefícios do Voe Mais.</p>
              <ul className="quick-register-benefits">
                <li>Reservas de voos nacionais e internacionais</li>
                <li>Hotéis com preços exclusivos</li>
                <li>Acúmulo de milhas a cada viagem</li>
                <li>Suporte prioritário 24 horas</li>
              </ul>
            </div>
            <div className="quick-register-form">
              {cadastroEnviado ? (
                <div className="alert alert-success" style={{ padding: '2rem', textAlign: 'center' }}>
                  <strong>Cadastro recebido!</strong><br />
                  <span style={{ fontSize: '0.9rem' }}>Redirecionando para o formulário completo...</span>
                </div>
              ) : (
                <form onSubmit={handleCadastroSubmit} noValidate>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="cadastro-nome">Nome completo *</label>
                      <input type="text" id="cadastro-nome" name="nome" className={`form-input ${cadastroErrors.nome ? 'error' : ''}`}
                        placeholder="Seu nome" value={cadastro.nome} onChange={handleCadastroChange} />
                      {cadastroErrors.nome && <span className="form-error">{cadastroErrors.nome}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="cadastro-email">E-mail *</label>
                      <input type="email" id="cadastro-email" name="email" className={`form-input ${cadastroErrors.email ? 'error' : ''}`}
                        placeholder="seu@email.com" value={cadastro.email} onChange={handleCadastroChange} />
                      {cadastroErrors.email && <span className="form-error">{cadastroErrors.email}</span>}
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label" htmlFor="cadastro-telefone">Telefone</label>
                      <input type="tel" id="cadastro-telefone" name="telefone" className={`form-input ${cadastroErrors.telefone ? 'error' : ''}`}
                        placeholder="(11) 99999-9999" value={cadastro.telefone} onChange={handleCadastroChange} />
                      {cadastroErrors.telefone && <span className="form-error">{cadastroErrors.telefone}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="cadastro-nascimento">Data de Nascimento</label>
                      <input type="date" id="cadastro-nascimento" name="dataNascimento" className="form-input"
                        value={cadastro.dataNascimento} onChange={handleCadastroChange} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="cadastro-cidade">Cidade</label>
                    <input type="text" id="cadastro-cidade" name="cidade" className="form-input"
                      placeholder="Sua cidade" value={cadastro.cidade} onChange={handleCadastroChange} />
                  </div>
                  <button type="submit" className="btn btn-accent btn-full btn-lg">Quero me cadastrar</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <ContatoSection />
    </main>
  )
}

export default Home
