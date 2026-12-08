import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import AuthBackHome from '../components/AuthBackHome'
import Logo from '../components/Logo'
import { useAuth } from '../context/useAuth'
import { authService } from '../services/auth.service'
import { usePageTitle } from '../utils/usePageTitle'

function ResetPassword() {
  usePageTitle('Nova senha — Voe Mais')
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = useMemo(() => params.get('token')?.trim() ?? '', [params])
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  if (!token) {
    return (
      <main className="auth-page" id="main-content">
        <AuthBackHome />
        <div className="auth-container">
          <div className="auth-header">
            <Logo size="lg" />
            <h1>Link inválido</h1>
            <p>Use o link enviado por e-mail ou solicite uma nova recuperação.</p>
          </div>
          <Link to="/login" className="btn btn-primary btn-full">
            Voltar ao login
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="auth-page" id="main-content">
      <AuthBackHome />
      <div className="auth-container">
        <div className="auth-header">
          <Logo size="lg" />
          <h1>🔐 Nova senha</h1>
          <p>Defina uma nova senha para acessar sua conta</p>
        </div>
        <div className="auth-form-card">
          {ok ? (
            <p role="status">
              Senha atualizada com sucesso.{' '}
              <Link to="/login">Entrar agora</Link>
            </p>
          ) : (
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                setError('')
                if (senha.length < 6) {
                  setError('Senha deve ter no mínimo 6 caracteres')
                  return
                }
                if (senha !== confirmar) {
                  setError('As senhas não coincidem')
                  return
                }
                setLoading(true)
                void authService
                  .resetPassword(token, senha)
                  .then(() => setOk(true))
                  .catch((err: unknown) => {
                    setError(err instanceof Error ? err.message : 'Não foi possível redefinir a senha')
                  })
                  .finally(() => setLoading(false))
              }}
            >
              {error ? (
                <span className="form-error auth-form-banner" role="alert">
                  {error}
                </span>
              ) : null}
              <div className="form-group">
                <label className="form-label" htmlFor="nova-senha">
                  Nova senha
                </label>
                <input
                  id="nova-senha"
                  type="password"
                  className="form-input"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="confirmar-senha">
                  Confirmar senha
                </label>
                <input
                  id="confirmar-senha"
                  type="password"
                  className="form-input"
                  value={confirmar}
                  onChange={(e) => setConfirmar(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? <span className="spinner" /> : 'Salvar nova senha'}
              </button>
              <p className="auth-footer-text" style={{ marginTop: '1rem' }}>
                <button type="button" className="link-button" onClick={() => navigate('/login')}>
                  Cancelar
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  )
}

export default ResetPassword