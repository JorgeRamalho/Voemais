import { useEffect, useState } from 'react'
import type { LegalTabId } from '../data/legalDocuments'
import LegalPolicyModal from './LegalPolicyModal'

export const OPEN_LEGAL_EVENT = 'voemais:open-legal'

export function openLegalPolicy(tab: LegalTabId = 'privacidade') {
  window.dispatchEvent(new CustomEvent<LegalTabId>(OPEN_LEGAL_EVENT, { detail: tab }))
}

function LegalPolicyHost() {
  const [modalOpen, setModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<LegalTabId>('privacidade')

  useEffect(() => {
    const handler = (e: Event) => {
      const tab = (e as CustomEvent<LegalTabId>).detail ?? 'privacidade'
      setActiveTab(tab)
      setModalOpen(true)
    }
    window.addEventListener(OPEN_LEGAL_EVENT, handler)
    return () => window.removeEventListener(OPEN_LEGAL_EVENT, handler)
  }, [])

  return (
    <LegalPolicyModal
      open={modalOpen}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onClose={() => setModalOpen(false)}
    />
  )
}

export default LegalPolicyHost