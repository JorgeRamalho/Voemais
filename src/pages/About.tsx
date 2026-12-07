import AboutSection from '../components/AboutSection'
import { usePageTitle } from '../utils/usePageTitle'

function About() {
  usePageTitle('Quem Somos — Por que reservar com a Voe Mais')

  return (
    <main className="main-content about-page-wrap" id="main-content">
      <AboutSection />
    </main>
  )
}

export default About