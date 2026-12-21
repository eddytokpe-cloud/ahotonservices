import * as React from 'react'
import { m, useReducedMotion } from 'motion/react'
import { ArrowRightIcon, ArrowUpRightIcon, MousePointerClickIcon, PlusIcon } from 'lucide-react'
import { useAssistant } from '@/components/assistant/AssistantProvider'
import { PoleIllustration } from '@/components/illustrations'
import { Button } from '@/components/ui/button'
import { POLES, type Pole, type PoleId } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

function ActivitiesList({ pole, className }: { pole: Pole; className?: string }) {
  return (
    <ul className={cn('space-y-2', className)}>
      {pole.activities.map((activity) => (
        <li key={activity} className="flex gap-2.5 text-sm leading-snug text-ink/85">
          <span
            className="mt-[0.48em] h-[2px] w-2.5 shrink-0 bg-orange"
            aria-hidden="true"
          />
          <span>{activity}</span>
        </li>
      ))}
    </ul>
  )
}

function PolePanel({ pole }: { pole: Pole }) {
  const { open } = useAssistant()
  const reduce = useReducedMotion()

  return (
    <div className="border border-ink/15 bg-ivory">
      <div className="flex items-center justify-between gap-4 border-b border-ink/12 bg-paper/70 px-5 py-3">
        <span className="type-label text-ink/70 tabular">Pôle {pole.index} / 06</span>
        <span className="type-label text-ink/60">{pole.shortName}</span>
      </div>
      <m.div
        key={pole.id}
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="grid gap-5 p-5 sm:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] sm:items-start xl:p-6"
      >
        <div className="self-start border border-ink/12 bg-blueprint-paper p-2">
          <PoleIllustration id={pole.id} />
        </div>
        <div>
          <h3 className="display text-[clamp(1.85rem,2.35vw,2.35rem)] leading-[0.98] text-ink">
            {pole.name}
          </h3>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink/75">{pole.tagline}</p>
          <p className="type-label mt-5 text-ink/60">Activités</p>
          <ActivitiesList pole={pole} className="mt-2.5" />
          <Button
            type="button"
            size="lg"
            className="mt-5 w-full"
            onClick={(event) => open({ serviceId: pole.id, trigger: event.currentTarget })}
          >
            Décrire ce projet
            <ArrowRightIcon aria-hidden="true" />
          </Button>
          <p className="mt-2.5 text-xs leading-relaxed text-ink/60">
            L’assistant s’ouvre avec « {pole.name} » présélectionné.
          </p>
        </div>
      </m.div>
    </div>
  )
}

export function PolesIndex() {
  const { open, isOpen: assistantOpen } = useAssistant()
  const reduce = useReducedMotion()
  const [activeId, setActiveId] = React.useState<PoleId>('renovation')
  const [openId, setOpenId] = React.useState<PoleId | null>('renovation')

  const activePole = POLES.find((pole) => pole.id === activeId) ?? POLES[0]

  return (
    <section id="poles" aria-labelledby="poles-titre" className="section-pad bg-paper/65">
      <div className="container-x">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-kicker flex items-center gap-3 text-ink/65">
              <span className="inline-block h-px w-8 bg-orange" aria-hidden="true" />
              Sommaire vivant
            </p>
            <h2
              id="poles-titre"
              className="display mt-4 text-[clamp(2.65rem,5.6vw,5rem)] leading-[0.95] text-ink"
            >
              Six pôles.
              <br />
              <span className="text-navy">Un seul fil.</span>
            </h2>
          </div>
          <p className="max-w-md text-[1.0125rem] leading-relaxed text-ink/75 lg:col-span-5 lg:justify-self-end">
            Parcourez les six pôles d’AHOTON SERVICES. Chaque ligne déplie ses activités puis
            ouvre l’assistant avec le bon pôle déjà choisi.
          </p>
        </Reveal>

        <div className="mt-9 grid gap-8 xl:mt-11 xl:grid-cols-12 xl:items-start xl:gap-9">
          <div className="hidden xl:col-span-5 xl:block">
            <ol className="border-t border-ink/15">
              {POLES.map((pole) => {
                const active = pole.id === activeId
                return (
                  <li key={pole.id} className="border-b border-ink/15">
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveId(pole.id)}
                      className={cn(
                        'group relative flex min-h-[4.75rem] w-full items-center gap-4 py-4 pr-3 pl-5 text-left transition-colors',
                        active ? 'bg-ivory' : 'hover:bg-ivory/65',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute inset-y-0 left-0 w-[3px] origin-top bg-orange transition-transform duration-300',
                          active ? 'scale-y-100' : 'scale-y-0',
                        )}
                      />
                      <span
                        className={cn(
                          'w-6 shrink-0 font-mono text-xs font-medium tabular',
                          active ? 'text-orange-deep' : 'text-ink/55',
                        )}
                      >
                        {pole.index}
                      </span>
                      <span
                        className={cn(
                          'display flex-1 text-[clamp(1.7rem,2.35vw,2.1rem)] leading-none',
                          active ? 'text-navy' : 'text-ink',
                        )}
                      >
                        {pole.name}
                      </span>
                      <span
                        className={cn(
                          'inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors',
                          active
                            ? 'border-navy bg-navy text-white'
                            : 'border-ink/20 text-ink/55 group-hover:border-navy group-hover:text-navy',
                        )}
                        aria-hidden="true"
                      >
                        <ArrowUpRightIcon className="size-4" />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <p className="mt-4 flex items-center gap-2 text-xs text-ink/60">
              <MousePointerClickIcon className="size-4 shrink-0 text-navy" aria-hidden="true" />
              Choisissez un pôle pour afficher ses activités.
            </p>
          </div>

          <div className="hidden xl:col-span-7 xl:block">
            <div className="xl:sticky xl:top-[calc(var(--header-h)+1.75rem)]">
              <PolePanel pole={activePole} />
            </div>
          </div>

          <div className="xl:hidden xl:col-span-12">
            <ul className="border-t border-ink/15">
              {POLES.map((pole) => {
                const expanded = openId === pole.id
                const panelId = `pole-panel-${pole.id}`
                return (
                  <li key={pole.id} className="border-b border-ink/15">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => setOpenId(expanded ? null : pole.id)}
                      className="flex min-h-16 w-full items-center gap-3.5 py-4 text-left"
                    >
                      <span className="w-6 shrink-0 font-mono text-xs font-medium text-ink/55 tabular">
                        {pole.index}
                      </span>
                      <span className="display flex-1 text-[clamp(1.4rem,5.6vw,2rem)] leading-none text-ink">
                        {pole.name}
                      </span>
                      <span
                        className={cn(
                          'inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors',
                          expanded
                            ? 'border-navy bg-navy text-white'
                            : 'border-ink/20 text-ink/60',
                        )}
                        aria-hidden="true"
                      >
                        <PlusIcon
                          className={cn(
                            'size-4 transition-transform duration-200',
                            expanded && 'rotate-45',
                          )}
                        />
                      </span>
                    </button>

                    {expanded && (
                      <m.div
                        id={panelId}
                        initial={reduce ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 sm:pl-9">
                          <div className="grid gap-5 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)] sm:items-start">
                            <div className="max-w-[260px] border border-ink/12 bg-blueprint-paper p-2 sm:max-w-none">
                              <PoleIllustration id={pole.id} />
                            </div>
                            <div>
                              <p className="text-[0.95rem] leading-relaxed text-ink/75">
                                {pole.tagline}
                              </p>
                              <p className="type-label mt-4 text-ink/60">Activités</p>
                              <ActivitiesList pole={pole} className="mt-2.5" />
                              <Button
                                type="button"
                                size="lg"
                                className="mt-4 w-full sm:w-auto"
                                onClick={(event) =>
                                  open({ serviceId: pole.id, trigger: event.currentTarget })
                                }
                              >
                                Décrire ce projet
                                <ArrowRightIcon aria-hidden="true" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </m.div>
                    )}
                  </li>
                )
              })}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-ink/60">
              Touchez un pôle pour lire ses activités, puis « Décrire ce projet » pour ouvrir
              l’assistant avec ce choix.{' '}
              <button
                type="button"
                className="min-h-11 rounded-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                onClick={(event) => {
                  if (!assistantOpen) open({ trigger: event.currentTarget })
                }}
              >
                Je ne sais pas encore
              </button>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
