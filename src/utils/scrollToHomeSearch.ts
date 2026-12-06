import { HOME_SEARCH_ID } from '../data/siteMap'
import { scrollToElementId, scrollToElementWhenReady } from './scrollToSection'

/** Rola até a caixa de pesquisa da Home, alinhada abaixo do header. */
export function scrollToHomeSearch(behavior: ScrollBehavior = 'smooth'): void {
  scrollToElementId(HOME_SEARCH_ID, behavior)
}

/** Aguarda layout (troca de aba / rota) antes de rolar. */
export function scrollToHomeSearchWhenReady(behavior: ScrollBehavior = 'smooth'): () => void {
  return scrollToElementWhenReady(HOME_SEARCH_ID, behavior)
}