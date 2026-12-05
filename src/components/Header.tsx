import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo'
import { APP_ROUTES, CONTACT_PAGE, HOME_SECTIONS } from '../data/siteMap'

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <header className="header">
      <div className="header-inner">
        <Logo showSlogan={false} size="sm" />

        <button type="button" className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Abrir menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={`header-nav ${menuOpen ? 'open' : ''}`} aria-label="Principal">
          <Link to={APP_ROUTES[0].href} className={isActive('/') ? 'active' : ''}>
            <span aria-hidden="true">🏠 </span>
            {APP_ROUTES[0].label}
          </Link>
          <Link to={APP_ROUTES[1].href} className={isActive('/reservas') ? 'active' : ''}>
            <span aria-hidden="true">✈️ </span>
            {APP_ROUTES[1].label}
          </Link>
          {HOME_SECTIONS.slice(0, 2).map((section) => (
            <Link key={section.id} to={section.href}>
              {section.label}
            </Link>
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
