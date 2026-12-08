import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import type { LoginData, FormErrors } from '../types'
import { authService } from '../services/auth.service'
import { useAuth } from '../context/useAuth'
import { isValidEmail } from '../utils/validation'
function LoginForm() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const redirectFrom = (location.state as { from?: string } | null)?.from
  const from = redirectFrom || '/dashboard'
  const [formData, setFormData] = useState<LoginData>({
    email: '',
    senha: '',
    remember: false,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [showRecover, setShowRecover] = useState(false)
  const [recoverEmail, setRecoverEmail] = useState('')
  const [recoverMsg, setRecoverMsg] = useState('')
  const [recoverError, setRecoverError] = useState('')
  const [recoverLoading, setRecoverLoading] = useState(false)
  const [showSenha, setShowSenha] = useState(false)

  const validate = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.email) {
      newErrors.email = 'E-mail é obrigatório'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'E-mail inválido'
    }

    if (!formData.senha) {
      newErrors.senha = 'Senha é obrigatória'
    } else if (formData.senha.length < 6) {
      newErrors.senha = 'Senha deve ter no mínimo 6 caracteres'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const handleRecover = async () => {
    const email = recoverEmail.trim()
    if (!isValidEmail(email)) {
      setRecoverError('Informe um e-mail válido')
      setRecoverMsg('')
      return
    }
    setRecoverError('')
    setRecoverLoading(true)
    try {
      const message = await authService.forgotPassword(email)
      setRecoverMsg(message.includes(email) ? message : `${message} (${email})`)
    } catch {
      setRecoverMsg(
        `Se ${email} estiver cadastrado, enviaremos as instruções de redefinição por e-mail.`,
      )
    } finally {
      setRecoverLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      await login(formData.email, formData.senha, formData.remember)
      navigate(from, { replace: true })
    } catch {
      setErrors({ form: 'E-mail ou senha inválidos' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {errors.form && (
        <span className="form-error auth-form-banner" role="alert">{errors.form}</span>
      )}

      <div className="form-group">
        <label className="form-label" htmlFor="email">E-mail</label>
        <input
          type="email"
          id="email"
          name="email"
          className={`form-input ${errors.email ? 'error' : ''}`}
          placeholder="seu@email.com"
          value={formData.email}
          onChange={handleChange}
          autoFocus
        />
        {errors.email && <span className="form-error">{errors.email}</span>}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="senha">Senha</label>
        <div className="password-input-wrap">
          <input
            type={showSenha ? 'text' : 'password'}
            id="senha"
            name="senha"
            className={`form-input ${errors.senha ? 'error' : ''}`}
            placeholder="Sua senha"
            value={formData.senha}
            onChange={handleChange}
            autoComplete="current-password"
          />
          <button
            type="button"
            className="password-input-toggle"
            onClick={() => setShowSenha((visible) => !visible)}
            aria-label={showSenha ? 'Ocultar senha' : 'Ver senha'}
            aria-pressed={showSenha}
          >
            {showSenha ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 3l18 18M10.58 10.58A2 2 0 0 0 12 14a2 2 0 0 0 1.42-.58M9.88 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.11 10 8a10.8 10.8 0 0 1-2.16 4.19M6.61 6.61A10.8 10.8 0 0 0 4 12c.73 4.89 5 8 10 8 1.39 0 2.72-.28 3.93-.79"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" />
              </svg>
            )}
            <span className="password-input-toggle-text">{showSenha ? 'Ocultar' : 'Ver'}</span>
          </button>
        </div>
        {errors.senha && <span className="form-error">{errors.senha}</span>}
      </div>

      <div className="form-group login-assist">
        <label className="form-checkbox">
          <input
            type="checkbox"
            name="remember"
            checked={formData.remember}
            onChange={handleChange}
          />
          Lembrar-me
        </label>
        <button
          type="button"
          className="link-button"
          aria-expanded={showRecover}
          aria-controls="recover-panel"
          onClick={() => {
            setShowRecover((open) => !open)
            setRecoverMsg('')
            setRecoverError('')
            setRecoverEmail((current) => current || formData.email)
          }}
        >
          Esqueceu a senha?
        </button>
      </div>

      {showRecover && (
        <div className="recover-box" id="recover-panel">
          <label className="form-label" htmlFor="recover-email">E-mail para recuperação</label>
          <div className="form-group">
            <input
              type="email"
              id="recover-email"
              className={`form-input ${recoverError ? 'error' : ''}`}
              placeholder="seu@email.com"
              value={recoverEmail}
              onChange={(e) => {
                setRecoverEmail(e.target.value)
                if (recoverError) setRecoverError('')
              }}
            />
            {recoverError && <span className="form-error" role="alert">{recoverError}</span>}
          </div>
          <button
            type="button"
            className="btn recover-submit-btn"
            disabled={recoverLoading}
            onClick={() => void handleRecover()}
          >
            {recoverLoading ? 'Enviando…' : 'Enviar instruções'}
          </button>
          {recoverMsg && <p className="recover-msg" role="status">{recoverMsg}</p>}
        </div>
      )}

      {!showRecover && (
        <button
          type="submit"
          className="btn btn-primary btn-full btn-lg"
          disabled={loading}
        >
          {loading ? <span className="spinner" /> : 'Entrar'}
        </button>
      )}

      <div className={`form-footer${showRecover ? ' form-footer--recover' : ''}`}>
        Não tem uma conta? <Link to="/cadastro">Cadastre-se</Link>
      </div>
    </form>
  )
}

export default LoginForm
