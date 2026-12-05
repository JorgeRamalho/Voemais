import { LEGAL_FOOTER_ITEMS } from '../data/siteMap'
import { openLegalPolicy } from '../lib/openLegalPolicy'
import { useLegalConsent } from '../context/useLegalConsent'

function LegalFooterLinks() {
  const { resetConsent } = useLegalConsent()

  return (
  <div className="footer-legal-actions">
      {LEGAL_FOOTER_ITEMS.map((item) => (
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