/** Espaço entre o header fixo e o topo visível do alvo */
const SECTION_SCROLL_GAP_PX = 12

export function getStickyHeaderOffset(): number {
  const header = document.querySelector<HTMLElement>('.header')
  return (header?.offsetHeight ?? 72) + SECTION_SCROLL_GAP_PX
}

/** Rola até um elemento por id, compensando o header fixo. */
export function scrollToElementId(id: string, behavior: ScrollBehavior = 'smooth'): boolean {
  const el = document.getElementById(id)
  if (!el) return false

  const top = el.getBoundingClientRect().top + window.scrollY - getStickyHeaderOffset()
  window.scrollTo({ top: Math.max(0, top), behavior })
  return true
}

/** Aguarda layout (rota / aba) antes de rolar. */
export function scrollToElementWhenReady(
  id: string,
  behavior: ScrollBehavior = 'smooth',
): () => void {
  let cancelled = false

  const run = () => {
    if (!cancelled) scrollToElementId(id, behavior)
  }

  requestAnimationFrame(() => requestAnimationFrame(run))
  const timeoutId = window.setTimeout(run, 150)

  return () => {
    cancelled = true
    window.clearTimeout(timeoutId)
  }
}