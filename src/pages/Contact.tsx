import ContatoSection from '../components/ContatoSection'
import { usePageTitle } from '../utils/usePageTitle'

function Contact() {
  usePageTitle('Fale Conosco — Voe Mais')

  return (
    <main className="main-content contato-page-wrap" id="main-content">
      <ContatoSection />
    </main>
  )
}

export default Contact