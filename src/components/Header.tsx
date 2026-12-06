import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo'
import FooterSiteLink from './FooterSiteLink'
import {
  APP_ROUTES,
  CONTACT_PAGE,
  HOME_RESERVAR_LINK,
  HOME_SECTIONS,
} from '../data/siteMap'

function Header() {
  const location = useLocation()
  const routeKey = `${location.pathname}${location.hash}`
  const [menuRoute, setMenuRoute] = useState<string | null>(null)
  const menuOpen = menuRoute === routeKey
  const closeMenu = () => setMenuRoute(null)
  const toggleMenu = () => setMenuRoute(menuOpen ? null : routeKey)

  const isActive = (path: string) => location.pathname === path

  return (
    <header className="header">
      <div className="header-inner" onClick={(event) => {
        if ((event.target as HTMLElement).closest('a')) closeMenu()
      }}>
        <Logo showSlogan={false} size="sm" />

        <button type="button" className="menu-toggle"
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav id="primary-nav" className={`header-nav ${menuOpen ? 'open' : ''}`} aria-label="Principal">
          <FooterSiteLink link={APP_ROUTES[0]} className={isActive('/') ? 'active' : ''}>
            <span aria-hidden="true">🏠 </span>
            {APP_ROUTES[0].label}
          </FooterSiteLink>
          <FooterSiteLink link={HOME_RESERVAR_LINK}>
            <span aria-hidden="true">✈️ </span>
            {HOME_RESERVAR_LINK.label}
          </FooterSiteLink>
          {HOME_SECTIONS.map((section) => (
            <FooterSiteLink key={section.id} link={section} />
          ))}
          <Link to={CONTACT_PAGE.href} className={isActive('/contato') ? 'active' : ''}>
            {CONTACT_PAGE.label}
          </Link>
        </nav>

        <div className="header-actions">
          <Link to={APP_ROUTES[2].href} className="btn btn-outline btn-sm">
            {APP_ROUTES[2].label}
          </Link>
          <Link to={APP_ROUTES[3].href} className="btn btn-primary btn-sm btn-primary-mobile">
            {APP_ROUTES[3].label}
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Header
