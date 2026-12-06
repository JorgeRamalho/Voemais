import type { LegalTabId } from '../data/legalDocuments'
import { useLegalConsent } from '../context/useLegalConsent'
import { openLegalPolicy } from '../lib/openLegalPolicy'

function LegalConsentBanner() {
  const { needsPrompt, acceptAll, rejectOptional, ready } = useLegalConsent()

  if (!ready || !needsPrompt) return null

  const openPolicy = (tab: LegalTabId) => openLegalPolicy(tab)

  return (
    <>
      <div className="legal-consent-scrim" aria-hidden="true" />
      <section
        className="legal-consent-popup"
        role="region"
        aria-labelledby="legal-consent-title"
        aria-describedby="legal-consent-desc"
      >
        <div className="container">
          <div className="legal-consent-card">
            <div className="legal-consent-icon" aria-hidden="true">
              🛡️
            </div>
            <div className="legal-consent-text">
              <h2 id="legal-consent-title">Privacidade e cookies</h2>
              <p id="legal-consent-desc">
                Utilizamos cookies e dados pessoais para o funcionamento do site, melhorar sua
                experiência e cumprir a LGPD. Leia nossas políticas e escolha como deseja continuar.
              </p>
              <nav className="legal-consent-links" aria-label="Links para políticas">
                <button type="button" onClick={() => openPolicy('privacidade')}>
                  Privacidade
                </button>
                <button type="button" onClick={() => openPolicy('termos')}>
                  Termos de Uso
                </button>
                <button type="button" onClick={() => openPolicy('cookies')}>
                  Cookies
                </button>
                <button type="button" onClick={() => openPolicy('lgpd')}>
                  LGPD
                </button>
              </nav>
            </div>
            <div className="legal-consent-actions">
              <button type="button" className="btn btn-primary" onClick={acceptAll}>
                Aceitar
              </button>
              <button type="button" className="btn btn-secondary" onClick={rejectOptional}>
                Recusar opcionais
              </button>
              <button
                type="button"
                className="btn btn-outline legal-consent-outline"
                onClick={() => openPolicy('privacidade')}
              >
                Ver políticas
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default LegalConsentBanner