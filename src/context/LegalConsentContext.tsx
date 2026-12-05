import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { LEGAL_POLICY_VERSION } from '../data/legalDocuments'
import {
  LegalConsentContext,
  type StoredConsent,
} from './legal-consent-context'

const STORAGE_KEY = 'voemais-legal-consent'

function readConsent(): StoredConsent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredConsent
    if (parsed.choice !== 'accepted' && parsed.choice !== 'rejected') return null
    if (parsed.policyVersion !== LEGAL_POLICY_VERSION) return null
    return parsed
  } catch {
    return null
  }
}

function writeConsent(data: StoredConsent) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  window.dispatchEvent(new Event('voemais:consent-changed'))
}

export function LegalConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<StoredConsent | null>(() => readConsent())
  const [ready] = useState(true)
  /** Reexibe o aviso a cada abertura, inicialização ou atualização da página. */
  const [dismissedThisVisit, setDismissedThisVisit] = useState(false)

  useEffect(() => {
    const onStorage = () => setConsent(readConsent())
    window.addEventListener('voemais:consent-changed', onStorage)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('voemais:consent-changed', onStorage)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const acceptAll = useCallback(() => {
    const next: StoredConsent = {
      choice: 'accepted',
      analytics: true,
      updatedAt: new Date().toISOString(),
      policyVersion: LEGAL_POLICY_VERSION,
    }
    writeConsent(next)
    setConsent(next)
    setDismissedThisVisit(true)
  }, [])

  const rejectOptional = useCallback(() => {
    const next: StoredConsent = {
      choice: 'rejected',
      analytics: false,
      updatedAt: new Date().toISOString(),
      policyVersion: LEGAL_POLICY_VERSION,
    }
    writeConsent(next)
    setConsent(next)
    setDismissedThisVisit(true)
  }, [])

  const resetConsent = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setConsent(null)
    setDismissedThisVisit(false)
    window.dispatchEvent(new Event('voemais:consent-changed'))
  }, [])

  const value = useMemo(
    () => ({
      consent,
      ready,
      needsPrompt: ready && !dismissedThisVisit,
      acceptAll,
      rejectOptional,
      resetConsent,
    }),
    [consent, ready, dismissedThisVisit, acceptAll, rejectOptional, resetConsent],
  )

  return <LegalConsentContext.Provider value={value}>{children}</LegalConsentContext.Provider>
}