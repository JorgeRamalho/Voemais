import { Link } from 'react-router-dom'
import Logo from './Logo'
import LegalFooterLinks from './LegalFooterLinks'

const SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://facebook.com/voemais', letter: 'F' },
  { label: 'Instagram', href: 'https://instagram.com/voemais', letter: 'I' },
  { label: 'LinkedIn', href: 'https://linkedin.com/company/voemais', letter: 'L' },
  { label: 'YouTube', href: 'https://youtube.com/@voemais', letter: 'Y' },
] as const

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo showSlogan={false} size="sm" />
            <p>
              Sua jornada começa aqui. Conectamos você ao céu com a melhor experiência
              em aviação. Do cadastro à decolagem, estamos com você em cada etapa.
            </p>
            <div className="footer-social">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                >
                  {s.letter}
                </a>
              ))}
            </div>
          </div>

          <div className="footer-column">
            <h4>Navegação</h4>
            <Link to="/">Início</Link>
            <Link to="/#recursos">Recursos</Link>
            <Link to="/#planos">Planos</Link>
            <Link to="/#contato">Contato</Link>
          </div>

          <div className="footer-column">
            <h4>Conta</h4>
            <Link to="/login">Entrar</Link>
            <Link to="/cadastro">Cadastrar</Link>
            <Link to="/dashboard">Painel</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Voe Mais. Todos os direitos reservados.</p>
          <div className="footer-bottom-end">
            <LegalFooterLinks />
            <p>Feito com <span aria-hidden="true">❤️</span> para quem ama voar</p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer