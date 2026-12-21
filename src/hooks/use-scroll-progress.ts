import * as React from 'react'

/** Progression de lecture de la page, entre 0 et 1. */
export function useScrollProgress(): number {
  const [progress, setProgress] = React.useState(0)

  React.useEffect(() => {
    if (typeof window === 'undefined') return
    let frame = 0

    const measure = () => {
      frame = 0
      const root = document.documentElement
      const max = root.scrollHeight - window.innerHeight
      if (max <= 0) {
        setProgress(0)
        return
      }
      const next = Math.min(1, Math.max(0, window.scrollY / max))
      setProgress(next)
    }

    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return progress
}
