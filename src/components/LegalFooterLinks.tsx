import { openLegalPolicy } from './LegalPolicyHost'
import type { LegalTabId } from '../data/legalDocuments'
import { useLegalConsent } from '../context/LegalConsentContext'

const ITEMS: { id: LegalTabId; label: string }[] = [
  { id: 'privacidade', label: 'Privacidade' },
  { id: 'termos', label: 'Termos' },
  { id: 'cookies', label: 'Cookies' },
  { id: 'lgpd', label: 'LGPD' },
]

function LegalFooterLinks() {
  const { resetConsent } = useLegalConsent()

  return (
  <div className="footer-legal-actions">
      {ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          className="footer-legal-button"
          onClick={() => openLegalPolicy(item.id)}
        >
          {item.label}
        </button>
      ))}
      <span className="footer-legal-sep" aria-hidden="true">
        ·
      </span>
      <button type="button" className="footer-legal-button" onClick={resetConsent}>
        Preferências de cookies
      </button>
    </div>
  )
}

export default LegalFooterLinks