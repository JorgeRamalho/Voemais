import { useState } from 'react'
import { Link } from 'react-router-dom'
import { bookingService } from '../services/booking.service'
import { CONTACT_INFO } from '../data/siteMap'
import { isValidEmail } from '../utils/validation'

interface ContatoSectionProps {
  /** `home` = bloco na landing; `page` = rota /contato */
  variant?: 'home' | 'page'
}

function ContatoSection({ variant = 'home' }: ContatoSectionProps) {
  const isPage = variant === 'page'
  const fieldPrefix = isPage ? 'contato-page' : 'contato'
  const Heading = isPage ? 'h1' : 'h2'

  const [form, setForm] = useState({ nome: '', email: '', mensagem: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: Record<string, string> = {}
    if (!form.nome.trim()) newErrors.nome = 'Nome é obrigatório'
    if (!form.email.trim()) newErrors.email = 'E-mail é obrigatório'
    else if (!isValidEmail(form.email)) newErrors.email = 'E-mail inválido'
    if (!form.mensagem.trim()) newErrors.mensagem = 'Mensagem é obrigatória'
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return }

    setLoading(true)
    try {
      await bookingService.submitContact(form)
      setSent(true)
      setForm({ nome: '', email: '', mensagem: '' })
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : 'Erro ao enviar' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section
      className={`contato-section${isPage ? ' contato-section--page' : ''}`}
      id={isPage ? undefined : 'contato'}
      aria-labelledby="contato-heading"
    >
      <div className="container">
        {isPage ? (
          <nav className="contato-breadcrumb" aria-label="Navegação">
            <Link to="/">Início</Link>
            <span aria-hidden="true">/</span>
            <span>Fale Conosco</span>
          </nav>
        ) : null}

        <div className="contato-inner">
          <div className="contato-info">
            <span className="section-emoji" aria-hidden="true">📬</span>
            <Heading id="contato-heading">Fale Conosco</Heading>
            <p>Estamos prontos para ajudar você em cada etapa da sua jornada.</p>
            {!isPage ? (
              <p className="contato-page-cta">
                <Link to="/contato" className="btn btn-primary">
                  Abrir página Fale Conosco
                </Link>
              </p>
            ) : null}
            <ul className="contato-details">
              <li>
                <strong>E-mail:</strong>{' '}
                <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
              </li>
              <li>
                <strong>Telefone:</strong>{' '}
                <a href={`tel:${CONTACT_INFO.phoneTel}`}>{CONTACT_INFO.phone}</a>
              </li>
              <li>
                <strong>Horário:</strong> {CONTACT_INFO.schedule}
              </li>
            </ul>
            <p className="contato-support-note">{CONTACT_INFO.supportNote}</p>
          </div>
          <div className="contato-form-wrapper">
            {sent ? (
              <div className="alert alert-success">
                <strong>Mensagem enviada!</strong> Retornaremos em breve.
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor={`${fieldPrefix}-nome`}>Nome *</label>
                  <input
                    type="text" id={`${fieldPrefix}-nome`} name="nome"
                    className={`form-input ${errors.nome ? 'error' : ''}`}
                    value={form.nome} onChange={handleChange}
                    placeholder="Seu nome"
                  />
                  {errors.nome && <span className="form-error">{errors.nome}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor={`${fieldPrefix}-email`}>E-mail *</label>
                  <input
                    type="email" id={`${fieldPrefix}-email`} name="email"
                    className={`form-input ${errors.email ? 'error' : ''}`}
                    value={form.email} onChange={handleChange}
                    placeholder="seu@email.com"
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor={`${fieldPrefix}-mensagem`}>Mensagem *</label>
                  <textarea
                    id={`${fieldPrefix}-mensagem`} name="mensagem" rows={4}
                    className={`form-input ${errors.mensagem ? 'error' : ''}`}
                    value={form.mensagem} onChange={handleChange}
                    placeholder="Como podemos ajudar?"
                  />
                  {errors.mensagem && <span className="form-error">{errors.mensagem}</span>}
                </div>
                {errors.form && <span className="form-error">{errors.form}</span>}
                <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                  {loading ? <span className="spinner spinner-dark" /> : 'Enviar Mensagem'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContatoSection