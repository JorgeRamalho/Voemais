import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { scrollToTopReliable } from '../utils/scrollToTopReliable'

/** Outras rotas: sempre topo ao abrir ou trocar de página. A Home trata o carrossel. */
function ScrollToTop() {
  const location = useLocation()

  useEffect(() => {
    if (location.pathname === '/') return
    return scrollToTopReliable('auto')
  }, [location.pathname, location.search, location.hash, location.key])

  return null
}

export default ScrollToTop