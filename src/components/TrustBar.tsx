import { Link } from 'react-router-dom'

const TRUST_ITEMS = [
  {
    icon: '🔒',
    title: 'Pagamento seguro',
    desc: 'PIX, cartão e parcelamento com proteção aos seus dados.',
  },
  {
    icon: '🛫',
    title: 'Melhor preço',
    desc: 'Compare voos e hotéis em um só lugar antes de reservar.',
  },
  {
    icon: '💬',
    title: 'Suporte humano',
    desc: 'Equipe pronta para ajudar antes, durante e depois da viagem.',
  },
  {
    icon: '📱',
    title: 'Acesso em qualquer lugar',
    desc: 'Gerencie reservas e cadastro pelo painel Voe Mais.',
  },
] as const

function TrustBar() {
  return (
    <section className="trust-bar" aria-labelledby="trust-bar-title">
      <div className="container">
        <div className="trust-bar-header">
          <h2 id="trust-bar-title" className="trust-bar-heading">
            Por que reservar com a Voe Mais
          </h2>
          <p className="trust-bar-intro">
            Missão, valores e tudo o que oferecemos — com o mesmo carinho do nosso portal de
            viagens.
          </p>
          <Link to="/sobre" className="trust-bar-cta">
            Conheça a Voe Mais — Quem Somos 🌍
          </Link>
        </div>
        <ul className="trust-bar-grid">
          {TRUST_ITEMS.map((item) => (
            <li key={item.title} className="trust-bar-item">
              <span className="trust-bar-icon" aria-hidden="true">
                {item.icon}
              </span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default TrustBar