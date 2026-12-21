import { POLES } from '@/lib/site'

/** Bandeau continu des six pôles : le « fil » qui relie les activités. */
export function PolesBand() {
  return (
    <div
      className="marquee border-y border-ink/12 bg-paper py-3.5"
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
            {POLES.map((pole) => (
              <span
                key={pole.id}
                className="inline-flex items-center gap-3 font-mono text-[0.6875rem] font-medium tracking-[0.14em] whitespace-nowrap text-ink/75 uppercase"
              >
                <span className="size-1.5 rounded-full bg-orange" aria-hidden="true" />
                <span className="text-ink/45 tabular">{pole.index}</span>
                {pole.name}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
