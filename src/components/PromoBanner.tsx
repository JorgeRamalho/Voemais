import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const DESTINOS = [
  { code: 'GIG', city: 'Rio de Janeiro', gate: 'B12', seat: '14A' },
  { code: 'SSA', city: 'Salvador', gate: 'C04', seat: '08C' },
  { code: 'LIS', city: 'Lisboa', gate: 'A21', seat: '02A' },
  { code: 'MIA', city: 'Miami', gate: 'D18', seat: '11F' },
] as const

/** Tráfego aéreo de fundo — alturas, velocidades e sentidos (leste/oeste) */
const SKY_TRAFFIC = [
  { id: 'p1', top: '12%', scale: 1, opacity: 0.95, duration: 20, delay: 0, direction: 'east' },
  { id: 'p2', top: '28%', scale: 0.72, opacity: 0.6, duration: 32, delay: -6, direction: 'west' },
  { id: 'p3', top: '46%', scale: 0.58, opacity: 0.48, duration: 38, delay: -14, direction: 'east' },
  { id: 'p4', top: '20%', scale: 0.65, opacity: 0.55, duration: 26, delay: -10, direction: 'west' },
  { id: 'p5', top: '62%', scale: 0.5, opacity: 0.4, duration: 44, delay: -22, direction: 'east' },
] as const

function endOfMonthMs(): number {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).getTime()
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function remaining(target: number) {
  const diff = Math.max(0, target - Date.now())
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  }
}

function PromoBanner() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const deadline = useRef(endOfMonthMs())
  const [inView, setInView] = useState(false)
  const [destIndex, setDestIndex] = useState(0)
  const [clock, setClock] = useState(() => remaining(deadline.current))

  const destino = DESTINOS[destIndex]
  const issued = new Intl.DateTimeFormat('pt-BR').format(new Date())

  useEffect(() => {
    const node = sectionRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true)
      },
      { threshold: 0.25 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const tick = () => setClock(remaining(deadline.current))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!inView) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      setDestIndex((current) => (current + 1) % DESTINOS.length)
    }, 3200)
    return () => window.clearInterval(id)
  }, [inView])

  const onTilt = (event: React.MouseEvent<HTMLDivElement>) => {
    const stage = stageRef.current
    if (!stage) return
    const box = stage.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    stage.style.setProperty('--tilt-x', `${(-y * 12).toFixed(2)}deg`)
    stage.style.setProperty('--tilt-y', `${(x * 16).toFixed(2)}deg`)
  }

  const resetTilt = () => {
    const stage = stageRef.current
    if (!stage) return
    stage.style.removeProperty('--tilt-x')
    stage.style.removeProperty('--tilt-y')
  }

  return (
    <section
      ref={sectionRef}
      id="promocao"
      className={`pass-promo${inView ? ' is-visible' : ''}`}
      aria-labelledby="pass-promo-title"
    >
      <div className="pass-promo-sky" aria-hidden="true">
        <div className="pass-promo-airspace">
          {SKY_TRAFFIC.map((flight) => (
            <span
              key={flight.id}
              className={`pass-promo-plane pass-promo-plane--${flight.direction}`}
              style={
                {
                  top: flight.top,
                  '--pass-scale': flight.scale,
                  '--pass-opacity': flight.opacity,
                  '--pass-duration': `${flight.duration}s`,
                  animationDelay: `${flight.delay}s`,
                } as React.CSSProperties
              }
            >
              <span className="pass-promo-contrail" />
              <span className="pass-promo-plane-icon">
                <svg viewBox="0 0 48 24" width={44} height={22} aria-hidden focusable="false">
                  <path
                    fill="currentColor"
                    d="M1 14 20 12 32 3l4 2-8 9 16-1 5-4 2 2-8 6-16 1 6 9-5 1-14-8-13 3z"
                  />
                </svg>
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="container pass-promo-layout">
        <div className="pass-promo-copy">
          <p className="pass-promo-kicker">Campanha embarque imediato</p>
          <h2 id="pass-promo-title">Seu bilhete de boas-vindas já está impresso</h2>
          <p>
            Escolheu o plano? Cadastre-se e retire 5.000 milhas, 20% na primeira passagem e
            15 dias do plano Prata — como se o cartão de embarque já estivesse na sua mão.
          </p>
          <ul className="pass-promo-perks">
            <li><strong>5.000</strong> milhas na confirmação</li>
            <li><strong>20%</strong> off no 1º voo</li>
            <li><strong>15 dias</strong> de Prata grátis</li>
          </ul>
          <p className="pass-promo-timer" aria-label="Tempo restante da oferta">
            Oferta até o fim do mês ·{' '}
            <span className="pass-promo-clock">
              {pad(clock.days)}d {pad(clock.hours)}h {pad(clock.minutes)}m {pad(clock.seconds)}s
            </span>
          </p>
          <Link to="/cadastro" className="btn btn-accent btn-lg">
            Retirar meu bilhete
          </Link>
        </div>

        <div
          ref={stageRef}
          className="pass-promo-stage"
          onMouseMove={onTilt}
          onMouseLeave={resetTilt}
        >
          <div className="boarding-pass-rig">
          <article className="boarding-pass" aria-label="Bilhete promocional Voe Mais">
            <div className="boarding-pass-sheet">
              <div className="boarding-pass-main">
                <header className="boarding-pass-head">
                  <span className="boarding-pass-brand">VOE MAIS</span>
                  <span className="boarding-pass-class">BÔNUS</span>
                </header>
                <p className="boarding-pass-flight">VM 2506 · econômico</p>
                <div className="boarding-pass-route">
                  <div>
                    <span className="boarding-pass-code">GRU</span>
                    <span className="boarding-pass-city">São Paulo</span>
                  </div>
                  <div className="boarding-pass-path" aria-hidden="true">
                    <i />
                  </div>
                  <div className="boarding-pass-dest" key={destino.code}>
                    <span className="boarding-pass-code">{destino.code}</span>
                    <span className="boarding-pass-city">{destino.city}</span>
                  </div>
                </div>
                <dl className="boarding-pass-grid">
                  <div>
                    <dt>Passageiro</dt>
                    <dd>VOCÊ</dd>
                  </div>
                  <div>
                    <dt>Data</dt>
                    <dd>{issued}</dd>
                  </div>
                  <div>
                    <dt>Portão</dt>
                    <dd>{destino.gate}</dd>
                  </div>
                  <div>
                    <dt>Assento</dt>
                    <dd>{destino.seat}</dd>
                  </div>
                </dl>
                <div className="boarding-pass-barcode" aria-hidden="true" />
              </div>
              <div className="boarding-pass-tear" aria-hidden="true" />
              <aside className="boarding-pass-stub">
                <span>VM 2506</span>
                <strong>5.000</strong>
                <small>milhas</small>
                <span className="boarding-pass-stub-code">{destino.code}</span>
              </aside>
              <span className="boarding-pass-stamp" aria-hidden="true">
                embarque
                <b>aberto</b>
              </span>
              <span className="boarding-pass-sheen" aria-hidden="true" />
            </div>
          </article>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PromoBanner
