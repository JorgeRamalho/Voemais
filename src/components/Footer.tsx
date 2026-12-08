import { useId, useState, type ReactNode } from 'react'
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

function FooterAccordionChevron() {
  return (
    <span className="footer-accordion__chevron" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M7.5 5L12.5 10L7.5 15"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

interface FooterAccordionProps {
  id: string
  title: ReactNode
  open: boolean
  onToggle: () => void
  children: ReactNode
  className?: string
  /** Bloco fixo (sem seta, sempre visível no mobile) — ex.: marca Voe Mais */
  staticSection?: boolean
}

function FooterAccordion({
  id,
  title,
  open,
  onToggle,
  children,
  className = '',
  staticSection = false,
}: FooterAccordionProps) {
  const panelId = `${id}-panel`
  const headingId = `${id}-heading`
  const isOpen = staticSection || open

  return (
    <section
      className={`footer-accordion${isOpen ? ' footer-accordion--open' : ''}${
        staticSection ? ' footer-accordion--static' : ''
      }${className ? ` ${className}` : ''}`}
    >
      <h3 className="footer-accordion__heading" id={headingId}>
        {staticSection ? (
          <span className="footer-accordion__title footer-accordion__title--static">{title}</span>
        ) : (
          <button
            type="button"
            className="footer-accordion__trigger"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={onToggle}
          >
            <span className="footer-accordion__title">{title}</span>
            <FooterAccordionChevron />
          </button>
        )}
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={headingId}
        className="footer-accordion__panel"
      >
        {children}
      </div>
    </section>
  )
}

function Footer() {
  const accordionBaseId = useId()
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({})
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterMsg, setNewsletterMsg] = useState('')

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }))
  }

  const isSectionOpen = (sectionId: string) => Boolean(openSections[sectionId])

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
        <div className="footer-grid">
          <FooterAccordion
            id={`${accordionBaseId}-brand`}
            title={<Logo showSlogan={false} size="sm" onDark />}
            open
            onToggle={() => {}}
            staticSection
            className="footer-brand"
          >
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
          </FooterAccordion>

          <FooterAccordion
            id={`${accordionBaseId}-contact`}
            title="Contato"
            open={isSectionOpen('contact')}
            onToggle={() => toggleSection('contact')}
            className="footer-contact-bar"
          >
            <ul className="footer-contact-list">
              {FOOTER_CONTACT_ITEMS.map((item) => (
                <li key={item.id}>
                  <span className="footer-contact-label">{CONTACT_LABELS[item.id] ?? item.label}</span>
                  <FooterSiteLink link={item} className="footer-contact-link" />
                </li>
              ))}
            </ul>
          </FooterAccordion>

          {Object.entries(FOOTER_NAV_GROUPS).map(([groupKey, group]) => (
            <FooterAccordion
              key={groupKey}
              id={`${accordionBaseId}-${groupKey}`}
              title={group.title}
              open={isSectionOpen(groupKey)}
              onToggle={() => toggleSection(groupKey)}
              className="footer-column"
            >
              <nav aria-label={group.title}>
                {group.links.map((link) => (
                  <FooterSiteLink key={link.id} link={link} />
                ))}
              </nav>
            </FooterAccordion>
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