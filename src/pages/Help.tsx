import FaqSection from '../components/FaqSection'
import { usePageTitle } from '../utils/usePageTitle'

function Help() {
  usePageTitle('Central de Ajuda — Voe Mais')

  return (
    <main className="main-content faq-page-wrap" id="main-content">
      <FaqSection />
    </main>
  )
}

export default Help