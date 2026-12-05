import { useContext } from 'react'
import { LegalConsentContext } from './legal-consent-context'

export function useLegalConsent() {
  const ctx = useContext(LegalConsentContext)
  if (!ctx) throw new Error('useLegalConsent must be used within LegalConsentProvider')
  return ctx
}