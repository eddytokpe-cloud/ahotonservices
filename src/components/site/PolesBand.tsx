import { SparklesIcon, UsersIcon } from 'lucide-react'
import { POLES } from '@/lib/site'

export function PolesBand() {
  return (
    <div
      className="marquee border-y border-ink/8 bg-paper py-4"
      role="group"
      aria-label="Les six pôles d’AHOTON SERVICES"
    >
      <div className="marquee-track">
        {[false, true].map((clone) => (
          <div
            key={clone ? 'clone' : 'source'}
            className="marquee-group"
            data-clone={clone ? 'true' : undefined}
            aria-hidden={clone ? 'true' : undefined}
          >
              <span className="inline-flex items-center gap-3.5 whitespace-nowrap text-navy">
                <SparklesIcon className="size-5 shrink-0 text-navy" aria-hidden="true" />
                <span className="font-display text-[1.35rem] leading-none italic">
                  Entretien &amp; nettoyage
                </span>
              </span>
              <span className="inline-flex items-center gap-3.5 whitespace-nowrap text-orange-deep">
                <UsersIcon className="size-5 shrink-0" aria-hidden="true" />
                <span className="font-display text-[1.35rem] leading-none italic">
                  Recrutement &amp; formation du personnel
                </span>
              </span>
              {POLES.map((pole) => (
              <span
                key={pole.id}
                className="inline-flex items-center gap-3.5 whitespace-nowrap text-ink/80"
              >
                <span className="size-1.5 rounded-full bg-orange" aria-hidden="true" />
                <span className="text-[0.6875rem] font-semibold tracking-[0.12em] text-ink/45 uppercase tabular">
                  {pole.index}
                </span>
                <span className="font-display text-[1.35rem] leading-none">{pole.name}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
