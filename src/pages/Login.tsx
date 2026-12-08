import { Link, Navigate } from 'react-router-dom'
import AuthBackHome from '../components/AuthBackHome'
import Logo from '../components/Logo'
import LoginForm from '../components/LoginForm'
import { useAuth } from '../context/useAuth'
import { usePageTitle } from '../utils/usePageTitle'

function Login() {
  usePageTitle('Entrar — Voe Mais')
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return (
    <main className="auth-page" id="main-content">
      <AuthBackHome />
      <div className="auth-container">
        <div className="auth-header">
          <Logo size="lg" />
          <h1>✈️ Bem-vindo de volta</h1>
          <p>Entre na sua conta para continuar sua jornada</p>
        </div>
        <div className="auth-form-card">
          <LoginForm />
        </div>
        <p className="auth-footer-text">
          Prefere explorar antes? <Link to="/">Ir para a página inicial</Link>
        </p>
      </div>
    </main>
  )
}

export default Login
