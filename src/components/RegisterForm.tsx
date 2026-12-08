import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useGoogleSignupReturn } from '../hooks/useGoogleSignupReturn'
import GoogleSignupFill from './GoogleSignupFill'
import { openLegalPolicy } from '../lib/openLegalPolicy'
import type { GoogleSignupProfile } from '../lib/googleSignup'
import type { RegisterData, FormErrors } from '../types'
import { useAuth } from '../context/useAuth'
import { planosDisponiveis } from '../data/planos'
import { fetchAddressByCep } from '../services/cep.service'
import { isValidCPF } from '../utils/validation'
const estados = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
]

const generos = ['Masculino', 'Feminino', 'Não binário', 'Prefiro não informar']

function RegisterForm() {
  const navigate = useNavigate()
  const { register, registerWithGoogle } = useAuth()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState<RegisterData>({
    nome: '', sobrenome: '', email: '', telefone: '',
    cpf: '', dataNascimento: '', genero: '', senha: '',
    confirmarSenha: '', cep: '', logradouro: '', numero: '',
    complemento: '', bairro: '', cidade: '', estado: '',
    tipoSanguineo: '', emergenciaContato: '', emergenciaTelefone: '',
    plano: 'basico', termos: false,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [cepLoading, setCepLoading] = useState(false)
  const numeroRef = useRef<HTMLInputElement>(null)

  const maskCPF = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11)
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  }

  const maskTelefone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11)
    if (digits.length <= 10) {
      return digits.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2')
    }
    return digits.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2')
  }

  const maskCEP = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8)
    return digits.replace(/(\d{5})(\d)/, '$1-$2')
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined

    let formattedValue: string = value
    if (name === 'cpf') formattedValue = maskCPF(value)
    else if (name === 'telefone') formattedValue = maskTelefone(value)
    else if (name === 'cep') formattedValue = maskCEP(value)

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : formattedValue,
    }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  useEffect(() => {
    const digits = formData.cep.replace(/\D/g, '')
    if (digits.length !== 8) {
      setCepLoading(false)
      return
    }

    const controller = new AbortController()
    setCepLoading(true)

    fetchAddressByCep(digits, controller.signal)
      .then((address) => {
        if (!address) {
          setErrors((prev) => ({
            ...prev,
            cep: 'CEP não encontrado',
            logradouro: '',
            bairro: '',
            cidade: '',
            estado: '',
          }))
          setFormData((prev) => ({
            ...prev,
            logradouro: '',
            bairro: '',
            cidade: '',
            estado: '',
          }))
          return
        }

        setFormData((prev) => ({
          ...prev,
          logradouro: address.logradouro,
          bairro: address.bairro,
          cidade: address.cidade,
          estado: address.estado,
          complemento: address.complemento || prev.complemento,
        }))
        setErrors((prev) => {
          const next = { ...prev }
          delete next.cep
          delete next.logradouro
          delete next.bairro
          delete next.cidade
          delete next.estado
          return next
        })
        numeroRef.current?.focus()
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setErrors((prev) => ({ ...prev, cep: 'Não foi possível consultar o CEP. Tente de novo.' }))
      })
      .finally(() => {
        if (!controller.signal.aborted) setCepLoading(false)
      })

    return () => controller.abort()
  }, [formData.cep])

  const validateStep1 = (): boolean => {
    const newErrors: FormErrors = {}
    if (!formData.nome) newErrors.nome = 'Nome é obrigatório'
    if (!formData.sobrenome) newErrors.sobrenome = 'Sobrenome é obrigatório'
    if (!formData.email) newErrors.email = 'E-mail é obrigatório'
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'E-mail inválido'
    if (!formData.telefone) newErrors.telefone = 'Telefone é obrigatório'
    else if (formData.telefone.replace(/\D/g, '').length < 10) newErrors.telefone = 'Telefone inválido'
    if (!formData.cpf) newErrors.cpf = 'CPF é obrigatório'
    else if (!isValidCPF(formData.cpf)) newErrors.cpf = 'CPF inválido'
    if (!formData.dataNascimento) newErrors.dataNascimento = 'Data de nascimento é obrigatória'
    if (!formData.genero) newErrors.genero = 'Selecione uma opção'
    if (!formData.senha) newErrors.senha = 'Senha é obrigatória'
    else if (formData.senha.length < 6) newErrors.senha = 'Mínimo 6 caracteres'
    if (formData.senha !== formData.confirmarSenha) newErrors.confirmarSenha = 'Senhas não conferem'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateStep2 = (): boolean => {
    const newErrors: FormErrors = {}
    if (!formData.cep) newErrors.cep = 'CEP é obrigatório'
    if (!formData.logradouro) newErrors.logradouro = 'Logradouro é obrigatório'
    if (!formData.numero) newErrors.numero = 'Número é obrigatório'
    if (!formData.bairro) newErrors.bairro = 'Bairro é obrigatório'
    if (!formData.cidade) newErrors.cidade = 'Cidade é obrigatória'
    if (!formData.estado) newErrors.estado = 'Estado é obrigatório'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep1()) setStep(2)
  }

  const handleBack = () => setStep(1)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (step === 1) { handleNext(); return }
    if (!validateStep2()) return
    if (!formData.termos) { setErrors((prev) => ({ ...prev, termos: 'Aceite os termos para continuar' })); return }

    setLoading(true)
    try {
      await register(formData)
      navigate('/dashboard')
    } catch {
      setErrors({ form: 'Erro ao cadastrar. Tente novamente.' })
    } finally {
      setLoading(false)
    }
  }

  const getPasswordStrength = (senha: string) => {
    if (!senha) return { label: '', class: '', width: '0%' }
    let score = 0
    if (senha.length >= 6) score++
    if (senha.length >= 10) score++
    if (/[A-Z]/.test(senha)) score++
    if (/[0-9]/.test(senha)) score++
    if (/[^A-Za-z0-9]/.test(senha)) score++
    const levels = [
      { label: 'Fraca', class: 'weak', width: '25%' },
      { label: 'Média', class: 'medium', width: '50%' },
      { label: 'Forte', class: 'strong', width: '75%' },
      { label: 'Muito forte', class: 'very-strong', width: '100%' },
    ]
    return levels[Math.min(score - 1, 3)] || { label: '', class: '', width: '0%' }
  }

  const pwStrength = getPasswordStrength(formData.senha)

  const handleGoogleSignup = useCallback(async (profile: GoogleSignupProfile) => {
    await registerWithGoogle(profile)
    navigate('/dashboard')
  }, [navigate, registerWithGoogle])

  const googleReturn = useGoogleSignupReturn(handleGoogleSignup)

  return (
    <form onSubmit={handleSubmit} noValidate>
      {googleReturn.message && (
        <span
          className={`form-error auth-form-banner auth-form-banner--${googleReturn.tone}`}
          role={googleReturn.tone === 'error' ? 'alert' : 'status'}
        >
          {googleReturn.message}
        </span>
      )}
      {errors.form && (
        <span className="form-error auth-form-banner" role="alert">{errors.form}</span>
      )}

      <GoogleSignupFill onSignedIn={handleGoogleSignup} />

      {/* Step indicator */}
      <div className="register-form-steps">
        {[1, 2].map((s) => (
          <div key={s} className="register-form-step">
            <div className={`register-form-step-dot${step >= s ? ' is-active' : ''}`} aria-hidden="true">
              {s}
            </div>
            <span className={`register-form-step-label${step >= s ? ' is-active' : ''}`}>
              {s === 1 ? 'Dados Pessoais' : 'Endereço & Plano'}
            </span>
          </div>
        ))}
      </div>

      {step === 1 && (
        <>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="nome">Nome *</label>
              <input type="text" id="nome" name="nome" className={`form-input ${errors.nome ? 'error' : ''}`}
                placeholder="Seu nome" value={formData.nome} onChange={handleChange} autoFocus />
              {errors.nome && <span className="form-error">{errors.nome}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="sobrenome">Sobrenome *</label>
              <input type="text" id="sobrenome" name="sobrenome" className={`form-input ${errors.sobrenome ? 'error' : ''}`}
                placeholder="Seu sobrenome" value={formData.sobrenome} onChange={handleChange} />
              {errors.sobrenome && <span className="form-error">{errors.sobrenome}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">E-mail *</label>
            <input type="email" id="email" name="email" className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="seu@email.com" value={formData.email} onChange={handleChange} />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="telefone">Telefone *</label>
              <input type="tel" id="telefone" name="telefone" className={`form-input ${errors.telefone ? 'error' : ''}`}
                placeholder="(11) 99999-9999" value={formData.telefone} onChange={handleChange} />
              {errors.telefone && <span className="form-error">{errors.telefone}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cpf">CPF *</label>
              <input type="text" id="cpf" name="cpf" className={`form-input ${errors.cpf ? 'error' : ''}`}
                placeholder="000.000.000-00" value={formData.cpf} onChange={handleChange} />
              {errors.cpf && <span className="form-error">{errors.cpf}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="dataNascimento">Data de Nascimento *</label>
              <input type="date" id="dataNascimento" name="dataNascimento"
                className={`form-input ${errors.dataNascimento ? 'error' : ''}`}
                value={formData.dataNascimento} onChange={handleChange} />
              {errors.dataNascimento && <span className="form-error">{errors.dataNascimento}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="genero">Gênero *</label>
              <select id="genero" name="genero" className={`form-select ${errors.genero ? 'error' : ''}`}
                value={formData.genero} onChange={handleChange}>
                <option value="">Selecione...</option>
                {generos.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              {errors.genero && <span className="form-error">{errors.genero}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="senha">Senha *</label>
              <input type="password" id="senha" name="senha"
                className={`form-input ${errors.senha ? 'error' : ''}`}
                placeholder="Mínimo 6 caracteres" value={formData.senha} onChange={handleChange} />
              {formData.senha && (
                <div className="password-strength">
                  <div className="password-strength-bar">
                    <div className={`password-strength-bar-fill ${pwStrength.class}`} style={{ width: pwStrength.width }} />
                  </div>
                  <span className="password-strength-text">
                    {pwStrength.label}
                  </span>
                </div>
              )}
              {errors.senha && <span className="form-error">{errors.senha}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="confirmarSenha">Confirmar Senha *</label>
              <input type="password" id="confirmarSenha" name="confirmarSenha"
                className={`form-input ${errors.confirmarSenha ? 'error' : ''}`}
                placeholder="Repita a senha" value={formData.confirmarSenha} onChange={handleChange} />
              {errors.confirmarSenha && <span className="form-error">{errors.confirmarSenha}</span>}
            </div>
          </div>

          <button type="button" className="btn btn-primary btn-full btn-lg" onClick={handleNext}>
            Próximo —
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <h4 style={{ marginBottom: 'var(--space-4)', color: 'var(--color-primary)' }}>
            Endereço
          </h4>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="cep">CEP *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  id="cep"
                  name="cep"
                  className={`form-input ${errors.cep ? 'error' : ''}`}
                  placeholder="00000-000"
                  value={formData.cep}
                  onChange={handleChange}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  aria-busy={cepLoading}
                  aria-describedby={cepLoading ? 'cep-busy-hint' : undefined}
                  style={cepLoading ? { paddingRight: '2.75rem' } : undefined}
                />
                {cepLoading && (
                  <>
                    <span
                      className="spinner"
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        right: '0.85rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                      }}
                    />
                    <span id="cep-busy-hint" className="visually-hidden">
                      Consultando endereço pelo CEP
                    </span>
                  </>
                )}
              </div>
              {errors.cep && <span className="form-error">{errors.cep}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="numero">Número *</label>
              <input
                ref={numeroRef}
                type="text"
                id="numero"
                name="numero"
                className={`form-input ${errors.numero ? 'error' : ''}`}
                placeholder="Nº"
                value={formData.numero}
                onChange={handleChange}
              />
              {errors.numero && <span className="form-error">{errors.numero}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="logradouro">Logradouro *</label>
            <input type="text" id="logradouro" name="logradouro" className={`form-input ${errors.logradouro ? 'error' : ''}`}
              placeholder="Rua, Avenida..." value={formData.logradouro} onChange={handleChange} />
            {errors.logradouro && <span className="form-error">{errors.logradouro}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="complemento">Complemento</label>
            <input type="text" id="complemento" name="complemento" className="form-input"
              placeholder="Apto, Bloco..." value={formData.complemento} onChange={handleChange} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="bairro">Bairro *</label>
              <input type="text" id="bairro" name="bairro" className={`form-input ${errors.bairro ? 'error' : ''}`}
                placeholder="Seu bairro" value={formData.bairro} onChange={handleChange} />
              {errors.bairro && <span className="form-error">{errors.bairro}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cidade">Cidade *</label>
              <input type="text" id="cidade" name="cidade" className={`form-input ${errors.cidade ? 'error' : ''}`}
                placeholder="Sua cidade" value={formData.cidade} onChange={handleChange} />
              {errors.cidade && <span className="form-error">{errors.cidade}</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="estado">Estado *</label>
            <select id="estado" name="estado" className={`form-select ${errors.estado ? 'error' : ''}`}
              value={formData.estado} onChange={handleChange}>
              <option value="">Selecione...</option>
              {estados.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
            </select>
            {errors.estado && <span className="form-error">{errors.estado}</span>}
          </div>

          <div className="form-divider">Plano</div>

          <div className="form-group">
            <label className="form-label" htmlFor="plano">Selecione seu Plano *</label>
            <select id="plano" name="plano" className="form-select" value={formData.plano} onChange={handleChange}>
              {planosDisponiveis.map((p) => <option key={p.id} value={p.id}>{p.nome} — {p.descricao}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-checkbox">
              <input type="checkbox" name="termos" checked={formData.termos} onChange={handleChange} />
              <span>
                Aceito os{' '}
                <button
                  type="button"
                  className="form-inline-link"
                  onClick={() => openLegalPolicy('termos')}
                >
                  termos de uso
                </button>{' '}
                e a{' '}
                <button
                  type="button"
                  className="form-inline-link"
                  onClick={() => openLegalPolicy('privacidade')}
                >
                  política de privacidade
                </button>
              </span>
            </label>
            {errors.termos && <span className="form-error">{errors.termos}</span>}
          </div>

          <div className="flex gap-4">
            <button type="button" className="btn btn-secondary btn-full btn-lg" onClick={handleBack}>
              Voltar
            </button>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Cadastrar'}
            </button>
          </div>
        </>
      )}

      <div className="form-footer" style={{ marginTop: 'var(--space-6)' }}>
        Já tem uma conta? <Link to="/login">Faça login</Link>
      </div>
    </form>
  )
}

export default RegisterForm
