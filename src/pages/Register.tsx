import { Link } from 'react-router-dom'
import AuthBackHome from '../components/AuthBackHome'
import Logo from '../components/Logo'
import RegisterForm from '../components/RegisterForm'
import { CADASTRO_FORM_START_ID } from '../data/siteMap'
import { usePageTitle } from '../utils/usePageTitle'

function Register() {
  usePageTitle('Cadastro — Voe Mais')

  return (
    <main className="auth-page" id="main-content">
      <AuthBackHome />
      <div className="auth-container auth-container--wide">
        <div className="auth-header" id={CADASTRO_FORM_START_ID}>
          <Logo size="lg" />
          <h1>Criar sua Conta</h1>
          <p>Preencha os dados para iniciar sua jornada de voo</p>
        </div>
        <div className="auth-form-card">
          <RegisterForm />
        </div>
        <p className="auth-footer-text">
          Prefere explorar antes? <Link to="/">Ir para a página inicial</Link>
        </p>
      </div>
    </main>
  )
}

export default Register
