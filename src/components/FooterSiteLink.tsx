import { Link, useLocation } from 'react-router-dom'
import type { SiteLink } from '../data/siteMap'
import { isOnSiteLinkTarget, scrollForSiteLink, siteLinkTo } from '../utils/siteLinkNavigation'

interface FooterSiteLinkProps {
  link: SiteLink
  className?: string
  children?: React.ReactNode
}

function FooterSiteLink({ link, className, children }: FooterSiteLinkProps) {
  const location = useLocation()
  const cn = className ?? ''

  if (link.kind === 'external') {
    const isMailOrTel = link.href.startsWith('mailto:') || link.href.startsWith('tel:')
    return (
      <a
        href={link.href}
        className={cn}
        title={link.description}
        target={isMailOrTel ? undefined : '_blank'}
        rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
      >
        {link.label}
      </a>
    )
  }

  const to = siteLinkTo(link)
  const isHomeTop =
    link.kind === 'route' &&
    link.href === '/' &&
    !link.hash &&
    !link.search &&
    location.pathname === '/'

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isHomeTop) {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
      window.history.replaceState(null, '', '/')
      return
    }

    if (isOnSiteLinkTarget(link, location.pathname, location.search, location.hash)) {
      e.preventDefault()
      scrollForSiteLink(link)
      const path = typeof to === 'string' ? to : to.pathname
      const search = typeof to === 'string' ? '' : (to.search ?? '')
      const hash = typeof to === 'string' ? '' : (to.hash ?? '')
      window.history.replaceState(null, '', `${path}${search}${hash}`)
    }
  }

  return (
    <Link to={to} state={link.state} className={cn} title={link.description} onClick={onClick}>
      {children ?? link.label}
    </Link>
  )
}

export default FooterSiteLink