import { useEffect, useId, useRef } from 'react'
import type { LegalTab, LegalTabId } from '../data/legalDocuments'
import { LEGAL_TABS } from '../data/legalDocuments'

interface LegalPolicyModalProps {
  open: boolean
  activeTab: LegalTabId
  onTabChange: (id: LegalTabId) => void
  onClose: () => void
}

function LegalPolicyModal({ open, activeTab, onTabChange, onClose }: LegalPolicyModalProps) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const tab = LEGAL_TABS.find((t) => t.id === activeTab) ?? LEGAL_TABS[0]

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="legal-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="legal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="legal-modal-header">
          <h2 id={titleId}>Documentos legais</h2>
          <button
            ref={closeRef}
            type="button"
            className="legal-modal-close"
            onClick={onClose}
            aria-label="Fechar"
          >
            ×
          </button>
        </header>

        <div className="legal-modal-tabs" role="tablist" aria-label="Políticas">
          {LEGAL_TABS.map((item: LegalTab) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === activeTab}
              className={item.id === activeTab ? 'is-active' : undefined}
              onClick={() => onTabChange(item.id)}
            >
              {item.title}
            </button>
          ))}
        </div>

        <div className="legal-modal-body" role="tabpanel">
          <h3>{tab.title}</h3>
          <p className="legal-modal-summary">{tab.summary}</p>
          {tab.sections.map((section) => (
            <section key={section.title}>
              <h4>{section.title}</h4>
              {section.body.map((line) => (
                <p key={line.slice(0, 40)}>{line}</p>
              ))}
            </section>
          ))}
          <p className="legal-modal-note">
            Texto informativo para o portal Voe Mais. Antes de produção, revise com assessoria jurídica
            (CNPJ, endereço e encarregado definitivos).
          </p>
        </div>

        <footer className="legal-modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Fechar
          </button>
        </footer>
      </div>
    </div>
  )
}

export default LegalPolicyModal