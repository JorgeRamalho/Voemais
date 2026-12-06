import { useEffect, useRef, useState } from 'react'
import { scrollToElementId } from '../utils/scrollToSection'

const DESTINOS = [
  { code: 'GIG', city: 'Rio de Janeiro', country: 'Brasil' },
  { code: 'LIS', city: 'Lisboa', country: 'Portugal' },
  { code: 'CUN', city: 'Cancún', country: 'México' },
  { code: 'FCO', city: 'Roma', country: 'Itália' },
  { code: 'MIA', city: 'Miami', country: 'EUA' },
  { code: 'CDG', city: 'Paris', country: 'França' },
] as const

const MARQUEE = [
  'Rio de Janeiro',
  'Lisboa',
  'Cancún',
  'Roma',
  'Miami',
  'Paris',
  'Tóquio',
  'Buenos Aires',
  'Nova York',
  'Fernando de Noronha',
]

const STARS = [
  { top: '8%', left: '6%', size: 2, delay: '0s' },
  { top: '14%', left: '18%', size: 3, delay: '0.6s' },
  { top: '22%', left: '31%', size: 2, delay: '1.2s' },
  { top: '9%', left: '48%', size: 2, delay: '0.3s' },
  { top: '18%', left: '62%', size: 3, delay: '1.8s' },
  { top: '11%', left: '78%', size: 2, delay: '0.9s' },
  { top: '28%', left: '88%', size: 2, delay: '1.4s' },
  { top: '36%', left: '12%', size: 2, delay: '2s' },
  { top: '42%', left: '72%', size: 3, delay: '0.4s' },
  { top: '7%', left: '92%', size: 2, delay: '1.1s' },
  { top: '48%', left: '4%', size: 2, delay: '1.6s' },
  { top: '16%', left: '54%', size: 2, delay: '0.2s' },
]

const PERKS = [
  { value: '5.000', label: 'milhas na hora' },
  { value: '20%', label: 'off no 1º voo' },
  { value: '30 dias', label: 'de Prata grátis' },
]

const MILES_TARGET = 5000

type TimeLeft = { days: number; hours: number; minutes: number; seconds: number }

function endOfMonthMs(): number {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).getTime()
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function remainingUntil(target: number): TimeLeft {
  const diff = Math.max(0, target - Date.now())
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  }
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  return reduced
}

function PromoBanner() {
  const reducedMotion = usePrefersReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)
  const [destIndex, setDestIndex] = useState(0)
  const [miles, setMiles] = useState(0)
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => remainingUntil(endOfMonthMs()))
  const deadline = useRef(endOfMonthMs())

  const destino = DESTINOS[destIndex]
  const boardingDate = new Intl.DateTimeFormat('pt-BR').format(new Date())

  useEffect(() => {
    const node = sectionRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true)
      },
      { threshold: 0.28 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const tick = () => setTimeLeft(remainingUntil(deadline.current))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (reducedMotion || !inView) return
    const id = window.setInterval(() => {
      setDestIndex((current) => (current + 1) % DESTINOS.length)
    }, 2800)
    return () => window.clearInterval(id)
  }, [inView, reducedMotion])

  useEffect(() => {
    if (!inView) return
    if (reducedMotion) {
      setMiles(MILES_TARGET)
      return
    }

    let frame = 0
    const started = performance.now()
    const duration = 1600

    const animate = (now: number) => {
      const progress = Math.min(1, (now - started) / duration)
      const eased = 1 - (1 - progress) ** 3
      setMiles(Math.round(MILES_TARGET * eased))
      if (progress < 1) frame = requestAnimationFrame(animate)
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [inView, reducedMotion])

  const goToCadastro = () => {
    scrollToElementId('cadastro')
  }

  const marqueeItems = [...MARQUEE, ...MARQUEE]

  return (
    <section
      ref={sectionRef}
      className={`promo-banner${inView ? ' is-inview' : ''}`}
      id="promocao"
      aria-labelledby="promo-heading"
    >
      <div className="promo-sky" aria-hidden="true">
        <div className="promo-aurora promo-aurora--left" />
        <div className="promo-aurora promo-aurora--right" />
        <div className="promo-horizon" />
        {STARS.map((star) => (
          <span
            key={`${star.top}-${star.left}`}
            className="promo-star"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
            }}
          />
        ))}
        <div className="promo-cloud promo-cloud--a" />
        <div className="promo-cloud promo-cloud--b" />
        <div className="promo-cloud promo-cloud--c" />
        <svg className="promo-route" viewBox="0 0 1200 280" preserveAspectRatio="none">
          <path
            d="M-20 190 C 180 40, 360 240, 560 110 S 920 40, 1220 150"
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="2"
            strokeDasharray="8 10"
          />
        </svg>
        <div className="promo-plane" aria-hidden="true">
          <svg viewBox="0 0 72 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M2 18.5 L28 16 L44 4 L48 6 L38 17 L62 16 L68 12 L70 14 L62 20 L38 21 L46 28 L41 29 L28 21 L8 24 L2 18.5Z"
              fill="url(#promoPlaneFill)"
            />
            <defs>
              <linearGradient id="promoPlaneFill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#FFA94D" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <div className="container promo-banner-inner">
        <div className="promo-copy">
          <p className="promo-kicker">Campanha Primeira Decolagem</p>
          <h2 id="promo-heading">
            Cadastre-se e decole com{' '}
            <span className="promo-miles">{miles.toLocaleString('pt-BR')}</span> milhas
          </h2>
          <p className="promo-lead">
            Escolheu o plano? Agora garanta o bônus de boas-vindas. Novos passageiros
            ganham milhas na hora, desconto no primeiro voo e um gostinho do Prata.
          </p>

          <ul className="promo-perks">
            {PERKS.map((perk) => (
              <li key={perk.label}>
                <strong>{perk.value}</strong>
                <span>{perk.label}</span>
              </li>
            ))}
          </ul>

          <div className="promo-countdown" aria-label="Tempo restante da oferta">
            <p className="promo-countdown-label">A oferta encerra em</p>
            <div className="promo-countdown-grid">
              {(
                [
                  [timeLeft.days, 'dias'],
                  [timeLeft.hours, 'hrs'],
                  [timeLeft.minutes, 'min'],
                  [timeLeft.seconds, 'seg'],
                ] as const
              ).map(([value, label]) => (
                <div key={label} className="promo-time">
                  <span className="promo-time-value">{pad(value)}</span>
                  <span className="promo-time-label">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="promo-actions">
            <button type="button" className="btn btn-accent btn-lg" onClick={goToCadastro}>
              Quero decolar agora
            </button>
            <p className="promo-fineprint">
              Válido para novos cadastros. Milhas creditadas após a confirmação da conta.
            </p>
          </div>
        </div>

        <div className="promo-ticket-wrap">
          <article className="promo-ticket" aria-label="Cartão de embarque promocional">
            <header className="promo-ticket-top">
              <span className="promo-ticket-brand">Voe Mais</span>
              <span className="promo-ticket-flight">VM 2506</span>
            </header>
            <div className="promo-ticket-route">
              <div>
                <span className="promo-ticket-code">GRU</span>
                <span className="promo-ticket-city">São Paulo</span>
              </div>
              <div className="promo-ticket-path" aria-hidden="true">
                <span />
                <svg viewBox="0 0 24 12" width="28" height="14">
                  <path d="M2 8 L10 7 L16 2 L18 3 L14 8 L22 8 L23 6 L24 7 L22 10 L14 10 L16 12 L14 12 L8 10 L2 11 Z" fill="currentColor" />
                </svg>
                <span />
              </div>
              <div>
                <span key={destino.code} className="promo-ticket-code promo-ticket-dest">
                  {destino.code}
                </span>
                <span className="promo-ticket-city">{destino.city}</span>
              </div>
            </div>
            <dl className="promo-ticket-meta">
              <div>
                <dt>Passageiro</dt>
                <dd>Você</dd>
              </div>
              <div>
                <dt>Data</dt>
                <dd>{boardingDate}</dd>
              </div>
              <div>
                <dt>Classe</dt>
                <dd>Bônus</dd>
              </div>
              <div>
                <dt>Destino</dt>
                <dd>{destino.country}</dd>
              </div>
            </dl>
            <div className="promo-ticket-perforation" aria-hidden="true" />
            <footer className="promo-ticket-bottom">
              <div className="promo-barcode" aria-hidden="true" />
              <span className="promo-ticket-gate">Portão A1 · Embarque aberto</span>
            </footer>
            <div className="promo-stamp" aria-hidden="true">
              <span>5.000</span>
              <small>milhas</small>
            </div>
          </article>
        </div>
      </div>

      <div className="promo-marquee" aria-hidden="true">
        <div className="promo-marquee-track">
          {marqueeItems.map((city, index) => (
            <span key={`${city}-${index}`}>
              ✈ {city}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

export default PromoBanner
