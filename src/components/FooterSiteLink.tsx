import { Link, useLocation } from 'react-router-dom'
import type { SiteLink } from '../data/siteMap'

interface FooterSiteLinkProps {
  link: SiteLink
  className?: string
}

function parseHashHref(href: string): { path: string; hash: string } {
  const hashIndex = href.indexOf('#')
  if (hashIndex < 0) return { path: href || '/', hash: '' }
  return {
    path: href.slice(0, hashIndex) || '/',
    hash: href.slice(hashIndex),
  }
}

function FooterSiteLink({ link, className }: FooterSiteLinkProps) {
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

  if (link.kind === 'hash') {
    const { path, hash } = parseHashHref(link.href)

    const scrollToSection = () => {
      if (!hash) return
      const id = hash.replace('#', '')
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      window.history.replaceState(null, '', `${path}${hash}`)
    }

    const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (location.pathname === path && hash) {
        e.preventDefault()
        scrollToSection()
      }
    }

    return (
      <Link to={link.href} className={cn} title={link.description} onClick={onClick}>
        {link.label}
      </Link>
    )
  }

  const to = link.search ? `${link.href}?${link.search}` : link.href

  return (
    <Link to={to} state={link.state} className={cn} title={link.description}>
      {link.label}
    </Link>
  )
}

export default FooterSiteLink