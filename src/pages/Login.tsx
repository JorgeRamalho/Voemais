import Logo from '../components/Logo'
import LoginForm from '../components/LoginForm'

function Login() {
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <Logo size="lg" />
          <h1>✈️ Bem-vindo de volta</h1>
          <p>Entre na sua conta para continuar sua jornada</p>
        </div>
        <div className="auth-form-card">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}

export default Login
