import { Link } from 'react-router-dom'
import { usePageTitle } from '../utils/usePageTitle'

function NotFound() {
  usePageTitle('Página não encontrada — Voe Mais')

  return (
    <main className="main-content" id="main-content">
      <section className="not-found">
        <p className="not-found-code" aria-hidden="true">404</p>
        <h1>Página não encontrada</h1>
        <p>O endereço que você acessou não existe ou foi movido.</p>
        <Link to="/" className="btn btn-primary">Voltar ao início</Link>
      </section>
    </main>
  )
}

export default NotFound
