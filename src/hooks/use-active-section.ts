import * as React from 'react'

/**
 * Repère la section visible dans une bande de lecture située au tiers haut de
 * l'écran. Le calcul repose sur IntersectionObserver : pas d'écouteur scroll.
 */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = React.useState('')
  const key = ids.join('|')

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return

    const elements = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    if (elements.length === 0) return

    const visible = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.boundingClientRect.top)
          } else {
            visible.delete(entry.target.id)
          }
        }
        if (visible.size === 0) return
        const topId = [...visible.entries()].sort((a, b) => a[1] - b[1])[0]?.[0]
        if (topId) setActive(topId)
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 },
    )

    for (const element of elements) observer.observe(element)
    return () => observer.disconnect()
  }, [key])

  return active
}
