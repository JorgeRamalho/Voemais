import type { LegalTabId } from '../data/legalDocuments'

export const OPEN_LEGAL_EVENT = 'voemais:open-legal'

export function openLegalPolicy(tab: LegalTabId = 'privacidade') {
  window.dispatchEvent(new CustomEvent<LegalTabId>(OPEN_LEGAL_EVENT, { detail: tab }))
}