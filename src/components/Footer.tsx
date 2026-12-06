import { useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from './Logo'
import LegalFooterLinks from './LegalFooterLinks'
import FooterSiteLink from './FooterSiteLink'
import {
  FOOTER_BRAND_LINKS,
  FOOTER_CONTACT_ITEMS,
  FOOTER_NAV_GROUPS,
  SITE_BRAND,
  SOCIAL_LINKS,
} from '../data/siteMap'

const CONTACT_LABELS: Record<string, string> = {
  'footer-email': 'E-mail',
  'footer-phone': 'Telefone',
  'footer-schedule': 'Atendimento',
}

function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterMsg, setNewsletterMsg] = useState('')

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault()
    const value = newsletterEmail.trim()
    if (!value || !value.includes('@')) {
      setNewsletterMsg('Informe um e-mail válido.')
      return
    }
    setNewsletterMsg('Obrigado! Você receberá novidades em breve.')
    setNewsletterEmail('')
  }

  return (
    <footer className="footer" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="visually-hidden">
        Rodapé do site {SITE_BRAND.name}
      </h2>

      <div className="container">
        <nav className="footer-contact-bar" aria-label="Contato rápido">
          <ul className="footer-contact-list">
            {FOOTER_CONTACT_ITEMS.map((item) => (
              <li key={item.id}>
                <span className="footer-contact-label">{CONTACT_LABELS[item.id] ?? item.label}</span>
                <FooterSiteLink link={item} className="footer-contact-link" />
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer-grid">
          <div className="footer-brand">
            <Logo showSlogan={false} size="sm" onDark />
            <p>
              {SITE_BRAND.description}{' '}
              <FooterSiteLink
                link={{
                  id: 'brand-tagline',
                  label: SITE_BRAND.tagline,
                  href: '/',
                  kind: 'route',
                  description: 'Ir para a página inicial',
                }}
                className="footer-inline-link"
              />
            </p>
            <nav className="footer-brand-links" aria-label="Atalhos">
              {FOOTER_BRAND_LINKS.map((link) => (
                <FooterSiteLink key={link.id} link={link} className="footer-inline-link" />
              ))}
            </nav>
            <div className="footer-social">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.description}
                >
                  {s.letter}
                </a>
              ))}
            </div>
            <form className="footer-newsletter" onSubmit={handleNewsletter} noValidate>
              <label className="footer-newsletter-label" htmlFor="footer-newsletter-email">
                Newsletter
              </label>
              <p className="footer-newsletter-hint">
                Dicas de viagem e ofertas exclusivas.{' '}
                <Link to="/cadastro" className="footer-inline-link">
                  Cadastre-se
                </Link>{' '}
                para benefícios completos.
              </p>
              <div className="footer-newsletter-row">
                <input
                  type="email"
                  id="footer-newsletter-email"
                  name="email"
                  className="footer-newsletter-input"
                  placeholder="seu@email.com"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value)
                    if (newsletterMsg) setNewsletterMsg('')
                  }}
                  autoComplete="email"
                />
                <button type="submit" className="btn btn-accent btn-sm">
                  Inscrever
                </button>
              </div>
              {newsletterMsg ? (
                <p className="footer-newsletter-feedback" role="status">
                  {newsletterMsg}{' '}
                  <Link to="/cadastro" className="footer-inline-link">
                    Completar cadastro
                  </Link>
                </p>
              ) : null}
            </form>
          </div>

          {Object.values(FOOTER_NAV_GROUPS).map((group) => (
            <div className="footer-column" key={group.title}>
              <h3>{group.title}</h3>
              <nav aria-label={group.title}>
                {group.links.map((link) => (
                  <FooterSiteLink key={link.id} link={link} />
                ))}
              </nav>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <p>
            &copy; {new Date().getFullYear()}{' '}
            <Link to="/" className="footer-inline-link footer-brand-name">
              {SITE_BRAND.name}
            </Link>
            . Todos os direitos reservados.
          </p>
          <div className="footer-bottom-end">
            <LegalFooterLinks />
            <p>
              <Link to="/contato" className="footer-inline-link">
                Fale conosco
              </Link>{' '}
              · Feito com <span aria-hidden="true">❤️</span> para quem ama voar
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer