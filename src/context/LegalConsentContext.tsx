import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

const STORAGE_KEY = 'voemais-legal-consent'

export type ConsentChoice = 'accepted' | 'rejected'

export interface StoredConsent {
  choice: ConsentChoice
  analytics: boolean
  updatedAt: string
}

function readConsent(): StoredConsent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredConsent
    if (parsed.choice !== 'accepted' && parsed.choice !== 'rejected') return null
    return parsed
  } catch {
    return null
  }
}

function writeConsent(data: StoredConsent) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  window.dispatchEvent(new Event('voemais:consent-changed'))
}

interface LegalConsentContextValue {
  consent: StoredConsent | null
  ready: boolean
  needsPrompt: boolean
  acceptAll: () => void
  rejectOptional: () => void
  resetConsent: () => void
}

const LegalConsentContext = createContext<LegalConsentContextValue | null>(null)

export function LegalConsentProvider({ children }: { children: ReactNode }) {
  const [consent, setConsent] = useState<StoredConsent | null>(null)
  const [ready, setReady] = useState(false)

  const sync = useCallback(() => setConsent(readConsent()), [])

  useEffect(() => {
    sync()
    setReady(true)
    const onStorage = () => sync()
    window.addEventListener('voemais:consent-changed', onStorage)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('voemais:consent-changed', onStorage)
      window.removeEventListener('storage', onStorage)
    }
  }, [sync])

  const acceptAll = useCallback(() => {
    const next: StoredConsent = {
      choice: 'accepted',
      analytics: true,
      updatedAt: new Date().toISOString(),
    }
    writeConsent(next)
    setConsent(next)
  }, [])

  const rejectOptional = useCallback(() => {
    const next: StoredConsent = {
      choice: 'rejected',
      analytics: false,
      updatedAt: new Date().toISOString(),
    }
    writeConsent(next)
    setConsent(next)
  }, [])

  const resetConsent = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setConsent(null)
    window.dispatchEvent(new Event('voemais:consent-changed'))
  }, [])

  const value = useMemo(
    () => ({
      consent,
      ready,
      needsPrompt: ready && consent === null,
      acceptAll,
      rejectOptional,
      resetConsent,
    }),
    [consent, ready, acceptAll, rejectOptional, resetConsent],
  )

  return <LegalConsentContext.Provider value={value}>{children}</LegalConsentContext.Provider>
}

export function useLegalConsent() {
  const ctx = useContext(LegalConsentContext)
  if (!ctx) throw new Error('useLegalConsent must be used within LegalConsentProvider')
  return ctx
}