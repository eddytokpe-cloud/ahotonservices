import { useScrollProgress } from '@/hooks/use-scroll-progress'
import { useActiveSection } from '@/hooks/use-active-section'
import { NAV_SECTIONS } from '@/lib/site'
import { cn } from '@/lib/utils'

const SECTION_IDS = NAV_SECTIONS.map((section) => section.id)

/**
 * Fil vertical fixe sur les grands écrans : il double la navigation sans
 * remplacer les liens (purement décoratif pour les lecteurs d'écran).
 */
export function ScrollThread() {
  const progress = useScrollProgress()
  const active = useActiveSection(SECTION_IDS)

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 left-5 z-30 hidden -translate-y-1/2 xl:block 2xl:left-8"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="font-mono text-[0.625rem] font-medium tracking-[0.22em] text-ink/55 uppercase [writing-mode:vertical-rl]">
          Le fil
        </span>
        <div className="relative h-[260px] w-[3px] rounded-full bg-ink/12">
          <div
            className="thread-progress-y absolute inset-x-0 top-0 w-full rounded-full bg-navy"
            style={{ height: `${Math.max(progress * 100, 2)}%` }}
          />
          <span
            className="absolute left-1/2 size-[9px] -translate-x-1/2 rounded-full border-2 border-ivory bg-orange transition-[top] duration-300"
            style={{ top: `calc(${Math.min(1, Math.max(0, progress)) * 100}% - 4.5px)` }}
          />
          {NAV_SECTIONS.map((section, index) => {
            const isActive = active === section.id
            return (
              <span
                key={section.id}
                className={cn(
                  'absolute left-1/2 size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-300',
                  isActive
                    ? 'border-orange bg-ivory'
                    : 'border-ink/35 bg-ivory',
                )}
                style={{ top: `${(index / (NAV_SECTIONS.length - 1)) * 100}%` }}
              />
            )
          })}
        </div>
        <span className="font-mono text-[0.625rem] font-medium tracking-[0.08em] text-ink/60 tabular">
          {String(Math.round(progress * 100)).padStart(2, '0')}%
        </span>
      </div>
    </div>
  )
}
