/** Garante topo da página mesmo após hidratação / layout tardio. */
export function scrollToTopReliable(behavior: ScrollBehavior = 'auto'): () => void {
  const run = () => window.scrollTo({ top: 0, left: 0, behavior })

  run()
  requestAnimationFrame(() => requestAnimationFrame(run))
  const t0 = window.setTimeout(run, 0)
  const t1 = window.setTimeout(run, 120)
  const t2 = window.setTimeout(run, 320)

  return () => {
    window.clearTimeout(t0)
    window.clearTimeout(t1)
    window.clearTimeout(t2)
  }
}