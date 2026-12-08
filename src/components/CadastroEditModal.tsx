import { useEffect, useId, useRef, useState } from 'react'
import { FORM_BOARD_EMOJI } from '../data/cadastroFields'
import { planosDisponiveis } from '../data/planos'
import { fetchAddressByCep } from '../services/cep.service'
import type { User } from '../types'
import { useAuth } from '../context/useAuth'
import {
  fullName,
  validateProfileEdit,
  type ProfileEditErrors,
  type ProfileEditPayload,
} from '../utils/cadastroAccount'

const ESTADOS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
]

function maskTelefone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 10) {
    return digits.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2')
  }
  return digits.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2')
}

function maskCEP(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8)
  return digits.replace(/(\d{5})(\d)/, '$1-$2')
}

function payloadFromUser(user: User): ProfileEditPayload {
  return {
    telefone: user.telefone,
    plano: user.plano,
    endereco: { ...user.endereco },
  }
}

type CadastroEditModalProps = {
  open: boolean
  onClose: () => void
}

function CadastroEditModal({ open, onClose }: CadastroEditModalProps) {
  const titleId = useId()
  const descId = useId()
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState<ProfileEditPayload | null>(null)
  const [errors, setErrors] = useState<ProfileEditErrors>({})
  const [loading, setLoading] = useState(false)
  const [cepLoading, setCepLoading] = useState(false)
  const numeroRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open && user) {
      setForm(payloadFromUser(user))
      setErrors({})
    }
  }, [open, user])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open || !form) return
    const digits = form.endereco.cep.replace(/\D/g, '')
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
          }))
          return
        }
        setForm((prev) =>
          prev
            ? {
                ...prev,
                endereco: {
                  ...prev.endereco,
                  logradouro: address.logradouro,
                  bairro: address.bairro,
                  cidade: address.cidade,
                  estado: address.estado,
                  complemento: address.complemento || prev.endereco.complemento,
                },
              }
            : prev,
        )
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
        setErrors((prev) => ({
          ...prev,
          cep: 'Não foi possível consultar o CEP. Tente de novo.',
        }))
      })
      .finally(() => {
        if (!controller.signal.aborted) setCepLoading(false)
      })

    return () => controller.abort()
  }, [open, form?.endereco.cep])

  if (!open || !user || !form) return null

  const handleTelefone = (value: string) => {
    setForm((prev) => (prev ? { ...prev, telefone: maskTelefone(value) } : prev))
    if (errors.telefone) setErrors((prev) => ({ ...prev, telefone: '' }))
  }

  const handleEnderecoField = (
    name: keyof ProfileEditPayload['endereco'],
    value: string,
  ) => {
    const formatted = name === 'cep' ? maskCEP(value) : value
    setForm((prev) =>
      prev ? { ...prev, endereco: { ...prev.endereco, [name]: formatted } } : prev,
    )
    if (name !== 'complemento' && errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const handlePlano = (plano: string) => {
    setForm((prev) => (prev ? { ...prev, plano } : prev))
    if (errors.plano) setErrors((prev) => ({ ...prev, plano: '' }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors = validateProfileEdit(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setLoading(true)
    setErrors({})
    try {
      await updateProfile(form)
      onClose()
    } catch {
      setErrors({ form: 'Não foi possível salvar. Tente novamente.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="form-board-modal-overlay" onClick={onClose} role="presentation">
      <div
        ref={panelRef}
        className="form-board-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="form-board-modal-header">
          <div>
            <h2 id={titleId}>
              <span className="form-board-emoji" aria-hidden="true">
                {FORM_BOARD_EMOJI.edit}
              </span>
              Atualizar cadastro
            </h2>
            <p id={descId} className="form-board-modal-lead">
              Edite somente telefone, endereço e plano. Nome, e-mail e documento não podem ser
              alterados aqui.
            </p>
          </div>
          <button type="button" className="form-board-modal-close" onClick={onClose}>
            Fechar
          </button>
        </header>

        <div className="form-board-modal-readonly">
          <p>
            <strong>{fullName(user) || user.email}</strong>
          </p>
          <p>
            {user.email} · CPF {user.cpf || '—'} · Matrícula {user.matricula}
          </p>
        </div>

        <form className="form-board-modal-form" onSubmit={handleSubmit} noValidate>
          {errors.form ? (
            <p className="form-error form-board-modal-banner" role="alert">
              {errors.form}
            </p>
          ) : null}

          <div className="form-divider">Telefone</div>
          <div className="form-group">
            <label className="form-label" htmlFor="edit-telefone">
              Telefone *
            </label>
            <input
              type="tel"
              id="edit-telefone"
              name="telefone"
              className={`form-input ${errors.telefone ? 'error' : ''}`}
              value={form.telefone}
              onChange={(e) => handleTelefone(e.target.value)}
              autoComplete="tel"
              inputMode="tel"
            />
            {errors.telefone ? <span className="form-error">{errors.telefone}</span> : null}
          </div>

          <div className="form-divider">Endereço</div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="edit-cep">
                CEP *
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  id="edit-cep"
                  className={`form-input ${errors.cep ? 'error' : ''}`}
                  value={form.endereco.cep}
                  onChange={(e) => handleEnderecoField('cep', e.target.value)}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  aria-busy={cepLoading}
                />
                {cepLoading ? (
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
                ) : null}
              </div>
              {errors.cep ? <span className="form-error">{errors.cep}</span> : null}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-numero">
                Número *
              </label>
              <input
                ref={numeroRef}
                type="text"
                id="edit-numero"
                className={`form-input ${errors.numero ? 'error' : ''}`}
                value={form.endereco.numero}
                onChange={(e) => handleEnderecoField('numero', e.target.value)}
              />
              {errors.numero ? <span className="form-error">{errors.numero}</span> : null}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-logradouro">
              Logradouro *
            </label>
            <input
              type="text"
              id="edit-logradouro"
              className={`form-input ${errors.logradouro ? 'error' : ''}`}
              value={form.endereco.logradouro}
              onChange={(e) => handleEnderecoField('logradouro', e.target.value)}
            />
            {errors.logradouro ? <span className="form-error">{errors.logradouro}</span> : null}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-complemento">
              Complemento
            </label>
            <input
              type="text"
              id="edit-complemento"
              className="form-input"
              value={form.endereco.complemento}
              onChange={(e) => handleEnderecoField('complemento', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="edit-bairro">
                Bairro *
              </label>
              <input
                type="text"
                id="edit-bairro"
                className={`form-input ${errors.bairro ? 'error' : ''}`}
                value={form.endereco.bairro}
                onChange={(e) => handleEnderecoField('bairro', e.target.value)}
              />
              {errors.bairro ? <span className="form-error">{errors.bairro}</span> : null}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-cidade">
                Cidade *
              </label>
              <input
                type="text"
                id="edit-cidade"
                className={`form-input ${errors.cidade ? 'error' : ''}`}
                value={form.endereco.cidade}
                onChange={(e) => handleEnderecoField('cidade', e.target.value)}
              />
              {errors.cidade ? <span className="form-error">{errors.cidade}</span> : null}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-estado">
              Estado *
            </label>
            <select
              id="edit-estado"
              className={`form-select ${errors.estado ? 'error' : ''}`}
              value={form.endereco.estado}
              onChange={(e) => handleEnderecoField('estado', e.target.value)}
            >
              <option value="">Selecione...</option>
              {ESTADOS.map((uf) => (
                <option key={uf} value={uf}>
                  {uf}
                </option>
              ))}
            </select>
            {errors.estado ? <span className="form-error">{errors.estado}</span> : null}
          </div>

          <div className="form-divider">Plano</div>
          <div className="form-group">
            <label className="form-label" htmlFor="edit-plano">
              Plano de assinatura *
            </label>
            <select
              id="edit-plano"
              className={`form-select ${errors.plano ? 'error' : ''}`}
              value={form.plano}
              onChange={(e) => handlePlano(e.target.value)}
            >
              {planosDisponiveis.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} — {p.descricao}
                </option>
              ))}
            </select>
            {errors.plano ? <span className="form-error">{errors.plano}</span> : null}
          </div>

          <footer className="form-board-modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Salvando…' : 'Salvar alterações'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}

export default CadastroEditModal