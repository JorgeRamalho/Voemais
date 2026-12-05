import { Link } from 'react-router-dom'
import { planosDisponiveis } from '../data/planos'

function PlanosSection() {
  return (
    <section className="planos-section" id="planos">
      <div className="container">
        <div className="features-header">
          <span className="section-emoji" aria-hidden="true">💎</span>
          <h2 className="text-gradient">Escolha seu Plano</h2>
          <p>Bronze, Prata ou Ouro — escolha o pacote ideal e faça upgrade quando quiser.</p>
        </div>
        <div className="planos-grid">
          {planosDisponiveis.map((plano) => {
            const featured = plano.tier === 'prata'
            return (
              <div
                key={plano.id}
                className={`plano-card plano-card--${plano.tier}${featured ? ' plano-card--featured' : ''}`}
              >
                {featured && <span className="plano-badge">Mais Popular</span>}
                <span className="plano-emoji" aria-hidden="true">
                  {plano.emoji}
                </span>
                <h3>{plano.nome}</h3>
                <p className="plano-desc">{plano.descricao}</p>
                <div className="plano-price">
                  <span className="plano-price-currency">R$</span>
                  <span className="plano-price-value">{plano.preco.toFixed(2).replace('.', ',')}</span>
                  <span className="plano-price-period">/mês</span>
                </div>
                <ul className="plano-benefits">
                  {plano.beneficios.map((b) => (
                    <li key={b}>✓ {b}</li>
                  ))}
                </ul>
                <Link to="/cadastro" className="btn btn-full plano-cta">
                  Assinar {plano.nome}
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default PlanosSection