import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import FooterSiteLink from './FooterSiteLink'
import HeaderUtilityBar from './HeaderUtilityBar'
import { useAuth } from '../context/useAuth'
import { fullName } from '../utils/cadastroAccount'
import {
  ABOUT_PAGE,
  APP_ROUTES,
  DASHBOARD_ROUTE,
  HEADER_PRODUCT_LINKS,
  HOME_SECTIONS,
} from '../data/siteMap'

function HeaderUserChipIcon() {
  return (
    <svg
      className="header-user-chip-icon"
      viewBox="0 0 24 24"
      width={18}
      height={18}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-3.31 0-6 1.79-6 4v1.5h12V18c0-2.21-2.69-4-6-4Z"
      />
    </svg>
  )
}

function isDashboardPath(pathname: string): boolean {
  return pathname === '/dashboard' || pathname.startsWith('/dashboard/')
}

function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const onDashboard = isDashboardPath(location.pathname)
  const routeKey = `${location.pathname}${location.hash}`
  const [menuRoute, setMenuRoute] = useState<string | null>(null)
  const menuOpen = menuRoute === routeKey
  const closeMenu = () => setMenuRoute(null)
  const toggleMenu = () => setMenuRoute(menuOpen ? null : routeKey)

  const isActive = (path: string) => location.pathname === path
  const displayName = user ? fullName(user) : ''

  const handleLogout = () => {
    logout()
    closeMenu()
    navigate('/')
  }

  return (
    <>
      <HeaderUtilityBar />
      <header className="header">
        <div
          className="header-inner"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a')) closeMenu()
          }}
        >
          <Logo showSlogan={false} size="xs" onDark />

          <button
            type="button"
            className="menu-toggle"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {menuOpen ? '✕' : '☰'}
          </button>

          <nav
            id="primary-nav"
            className={`header-nav ${menuOpen ? 'open' : ''}`}
            aria-label="Principal"
          >
            {HEADER_PRODUCT_LINKS.map((link) => (
              <FooterSiteLink key={link.id} link={link} />
            ))}
            {HOME_SECTIONS.map((section) => (
              <FooterSiteLink key={section.id} link={section} />
            ))}
            <div className="header-nav-end">
              <Link
                to={ABOUT_PAGE.href}
                className={isActive(ABOUT_PAGE.href) ? 'active' : ''}
              >
                {ABOUT_PAGE.label}
              </Link>
              <Link
                to="/reservas"
                className={`btn btn-primary btn-sm header-nav-cta${isActive('/reservas') ? ' active' : ''}`}
              >
                Reservar Agora
              </Link>
            </div>
            {isAuthenticated && user ? (
              <div className="header-auth-mobile">
                <Link
                  to={DASHBOARD_ROUTE.href}
                  className={isActive(DASHBOARD_ROUTE.href) ? 'active' : ''}
                  title={displayName || undefined}
                >
                  <HeaderUserChipIcon />
                  {user.nome || DASHBOARD_ROUTE.label}
                </Link>
                {onDashboard ? (
                  <button type="button" className="header-nav-button" onClick={handleLogout}>
                    Sair
                  </button>
                ) : null}
              </div>
            ) : null}
          </nav>

          <div className="header-actions">
            {isAuthenticated && user ? (
              <div className="header-session-actions">
                <Link
                  to={DASHBOARD_ROUTE.href}
                  className={`header-user-chip${isActive(DASHBOARD_ROUTE.href) ? ' active' : ''}`}
                  title={displayName || DASHBOARD_ROUTE.label}
                  aria-label={
                    displayName
                      ? `Abrir painel de ${displayName}`
                      : DASHBOARD_ROUTE.description
                  }
                >
                  <HeaderUserChipIcon />
                  {user.nome || DASHBOARD_ROUTE.label}
                </Link>
                {onDashboard ? (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm header-dashboard-logout"
                    onClick={handleLogout}
                  >
                    Sair
                  </button>
                ) : null}
              </div>
            ) : (
              <>
                <Link to={APP_ROUTES[2].href} className="btn btn-outline btn-sm">
                  {APP_ROUTES[2].label}
                </Link>
                <Link to={APP_ROUTES[3].href} className="btn btn-primary btn-sm btn-primary-mobile">
                  {APP_ROUTES[3].label}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  )
}

export default Header