import { Link } from 'react-router-dom'

function AuthBackHome() {
  return (
    <nav className="auth-back-home" aria-label="Navegação da página">
      <Link to="/">← Voltar ao início</Link>
    </nav>
  )
}

export default AuthBackHome