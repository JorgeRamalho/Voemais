import { Link } from 'react-router-dom'
import { planosDisponiveis } from '../data/planos'

function PlanosSection() {
  return (
    <section className="planos-section" id="planos">
      <div className="container">
        <div className="features-header">
          <span className="section-emoji" aria-hidden="true">💎</span>
          <h2 className="text-gradient">Escolha seu Plano</h2>
          <p>Planos flexíveis para cada estilo de viagem. Comece grátis e faça upgrade quando quiser.</p>
        </div>
        <div className="planos-grid">
          {planosDisponiveis.map((plano, i) => (
            <div
              key={plano.id}
              className={`plano-card ${i === 1 ? 'plano-card--featured' : ''}`}
            >
              {i === 1 && <span className="plano-badge">Mais Popular</span>}
              <h3>{plano.nome}</h3>
              <p className="plano-desc">{plano.descricao}</p>
              <div className="plano-price">
                {plano.preco === 0 ? (
                  <span className="plano-price-value">Grátis</span>
                ) : (
                  <>
                    <span className="plano-price-currency">R$</span>
                    <span className="plano-price-value">{plano.preco.toFixed(2).replace('.', ',')}</span>
                    <span className="plano-price-period">/mês</span>
                  </>
                )}
              </div>
              <ul className="plano-benefits">
                {plano.beneficios.map((b) => (
                  <li key={b}>✓ {b}</li>
                ))}
              </ul>
              <Link to="/cadastro" className={`btn btn-full ${i === 1 ? 'btn-accent' : 'btn-primary'}`}>
                {plano.preco === 0 ? 'Começar Grátis' : 'Assinar Agora'}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default PlanosSection
