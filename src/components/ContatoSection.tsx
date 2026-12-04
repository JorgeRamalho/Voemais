import { useState } from 'react'
import { bookingService } from '../services/booking.service'
import { isValidEmail } from '../utils/validation'

function ContatoSection() {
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
    <section className="contato-section" id="contato">
      <div className="container">
        <div className="contato-inner">
          <div className="contato-info">
            <span className="section-emoji" aria-hidden="true">📬</span>
            <h2>Fale Conosco</h2>
            <p>Estamos prontos para ajudar você em cada etapa da sua jornada.</p>
            <ul className="contato-details">
              <li><strong>E-mail:</strong> contato@voemais.com.br</li>
              <li><strong>Telefone:</strong> 0800 123 4567</li>
              <li><strong>Horário:</strong> Seg–Sex, 8h às 20h</li>
            </ul>
          </div>
          <div className="contato-form-wrapper">
            {sent ? (
              <div className="alert alert-success">
                <strong>Mensagem enviada!</strong> Retornaremos em breve.
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label className="form-label" htmlFor="contato-nome">Nome *</label>
                  <input
                    type="text" id="contato-nome" name="nome"
                    className={`form-input ${errors.nome ? 'error' : ''}`}
                    value={form.nome} onChange={handleChange}
                    placeholder="Seu nome"
                  />
                  {errors.nome && <span className="form-error">{errors.nome}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="contato-email">E-mail *</label>
                  <input
                    type="email" id="contato-email" name="email"
                    className={`form-input ${errors.email ? 'error' : ''}`}
                    value={form.email} onChange={handleChange}
                    placeholder="seu@email.com"
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="contato-mensagem">Mensagem *</label>
                  <textarea
                    id="contato-mensagem" name="mensagem" rows={4}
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
