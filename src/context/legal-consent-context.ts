import { createContext } from 'react'

export type ConsentChoice = 'accepted' | 'rejected'

export interface StoredConsent {
  choice: ConsentChoice
  analytics: boolean
  updatedAt: string
  policyVersion: string
}

export interface LegalConsentContextValue {
  consent: StoredConsent | null
  ready: boolean
  needsPrompt: boolean
  acceptAll: () => void
  rejectOptional: () => void
  resetConsent: () => void
}

export const LegalConsentContext = createContext<LegalConsentContextValue | null>(null)