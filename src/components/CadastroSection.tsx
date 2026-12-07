import RegisterForm from './RegisterForm'

const benefits = [
  { icon: '✈️', text: 'Reserve voos e serviços com preços competitivos' },
  { icon: '🎫', text: 'Acompanhe milhas e movimentações no painel' },
  { icon: '💎', text: 'Escolha o plano Bronze, Prata ou Ouro' },
  { icon: '🔒', text: 'Dados protegidos conforme nossa política de privacidade' },
  { icon: '📞', text: 'Suporte humano quando você precisar, do planejamento ao embarque.' },
  { icon: '🚗', text: 'Retire e devolva no aeroporto ou no centro da cidade.' },
] as const

function CadastroSection() {
  return (
    <section className="quick-register" id="cadastro-home" aria-labelledby="cadastro-heading">
      <div className="container">
        <div className="quick-register-inner">
          <div className="quick-register-info">
            <span className="section-emoji" aria-hidden="true">
              📝
            </span>
            <h2 id="cadastro-heading">Cadastre-se na Voe Mais</h2>
            <p>
              Preencha o formulário ao lado e comece sua jornada. Matrícula completa em poucos
              passos — o mesmo fluxo da página de cadastro.
            </p>
            <ul className="quick-register-benefits">
              {benefits.map((item) => (
                <li key={item.text}>
                  <span aria-hidden="true">{item.icon}</span>
                  {item.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="quick-register-form">
            <div className="home-register-form-card">
              <RegisterForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CadastroSection