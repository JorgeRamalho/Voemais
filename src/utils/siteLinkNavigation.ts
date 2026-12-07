import type { To } from 'react-router-dom'
import { CADASTRO_ROUTE, HOME_SEARCH_ID, type SiteLink } from '../data/siteMap'
import { scrollToElementId } from './scrollToSection'
import { scrollToHomeSearch } from './scrollToHomeSearch'

export function siteLinkTo(link: SiteLink): To {
  if (link.kind === 'hash') {
    const hashIndex = link.href.indexOf('#')
    const pathname = hashIndex >= 0 ? link.href.slice(0, hashIndex) || '/' : '/'
    const hash = hashIndex >= 0 ? link.href.slice(hashIndex) : ''
    return { pathname, hash }
  }

  if (link.search || link.hash) {
    return {
      pathname: link.href,
      ...(link.search ? { search: `?${link.search}` } : {}),
      ...(link.hash ? { hash: link.hash.startsWith('#') ? link.hash : `#${link.hash}` } : {}),
    }
  }

  return link.href
}

export function scrollForSiteLink(link: SiteLink): void {
  if (link.kind === 'route' && link.href === CADASTRO_ROUTE && !link.hash) {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    return
  }

  if (link.hash) {
    const id = link.hash.replace(/^#/, '')
    if (id === HOME_SEARCH_ID) scrollToHomeSearch('smooth')
    else scrollToElementId(id, 'smooth')
    return
  }

  if (link.kind === 'hash') {
    const hashIndex = link.href.indexOf('#')
    if (hashIndex < 0) return
    const id = link.href.slice(hashIndex + 1)
    if (id === HOME_SEARCH_ID) scrollToHomeSearch('smooth')
    else scrollToElementId(id, 'smooth')
  }
}

export function isOnSiteLinkTarget(
  link: SiteLink,
  pathname: string,
  search: string,
  hash: string,
): boolean {
  const to = siteLinkTo(link)
  if (typeof to === 'string') {
    return pathname === to && !search && !hash
  }

  if (pathname !== to.pathname) return false
  if (to.search !== undefined && search !== to.search) return false
  if (to.hash !== undefined && hash !== to.hash) return false
  if (to.hash === undefined && to.search === undefined && link.href === '/' && !link.hash) {
    return true
  }
  return true
}