import { CADASTRO_FORM_START_ID } from '../data/siteMap'

/** Rola até o início do formulário na página /cadastro (sem compensar header — página sem menu fixo). */
export function scrollToCadastroPage(behavior: ScrollBehavior = 'auto'): void {
  const el = document.getElementById(CADASTRO_FORM_START_ID)
  if (el) {
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: Math.max(0, top), behavior })
    return
  }
  window.scrollTo({ top: 0, left: 0, behavior })
}

/** Aguarda layout (lazy route / hidratação) antes de posicionar a página de cadastro. */
export function scrollToCadastroPageWhenReady(behavior: ScrollBehavior = 'auto'): () => void {
  let cancelled = false

  const run = () => {
    if (!cancelled) scrollToCadastroPage(behavior)
  }

  requestAnimationFrame(() => requestAnimationFrame(run))
  const timeoutId = window.setTimeout(run, 150)

  return () => {
    cancelled = true
    window.clearTimeout(timeoutId)
  }
}