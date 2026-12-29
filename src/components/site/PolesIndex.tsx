import * as React from 'react'
import { m, useReducedMotion } from 'motion/react'
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  MousePointerClickIcon,
  PlusIcon,
  SparklesIcon,
  StarIcon,
  UsersIcon,
} from 'lucide-react'
import { useAssistant } from '@/components/assistant/AssistantProvider'
import { Button } from '@/components/ui/button'
import { POLES, type Pole, type PoleId } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

function ActivitiesList({ pole, className }: { pole: Pole; className?: string }) {
  return (
    <ul className={cn('space-y-2.5', className)}>
      {pole.activities.map((activity) => (
        <li key={activity} className="flex gap-3 text-[0.9375rem] leading-snug text-ink/80">
          <span className="mt-[0.52em] size-1.5 shrink-0 rounded-full bg-orange" aria-hidden="true" />
          <span>{activity}</span>
        </li>
      ))}
    </ul>
  )
}

function FeaturedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-orange px-3 py-1.5 text-[0.6875rem] font-bold tracking-[0.1em] text-white uppercase shadow-[0_10px_24px_-12px_rgba(242,106,27,0.8)]',
        className,
      )}
    >
      <StarIcon className="size-3.5 shrink-0" aria-hidden="true" />
      Activité phare
    </span>
  )
}

const FEATURED_HEADLINES: Partial<Record<PoleId, { title: string; text: string }>> = {
  renovation: {
    title: 'Entretien & nettoyage',
    text: 'Locaux professionnels, bureaux, domiciles : un entretien régulier et soigné, avec nos produits et notre personnel formé. Entreprise et particulier, même exigence.',
  },
  services: {
    title: 'Recrutement & formation du personnel',
    text: 'Nous recrutons, plaçons et formons votre personnel — en entreprise comme à domicile : accueil, entretien, gardiennage, assistance. Un interlocuteur unique, du besoin à la mise en poste.',
  },
}

function FeaturedCard({ pole }: { pole: Pole }) {
  const { open } = useAssistant()
  const headline = FEATURED_HEADLINES[pole.id]
  const Icon = pole.id === 'renovation' ? SparklesIcon : UsersIcon
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-ink/10 bg-ivory shadow-[0_28px_70px_-44px_rgba(19,34,46,0.45)]">
      <div className="relative overflow-hidden bg-paper">
        <img
          src={pole.image}
          alt={pole.imageAlt}
          className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
          decoding="async"
        />
        <FeaturedBadge className="absolute top-4 left-4" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6 sm:p-7">
        <h3 className="display flex items-start gap-2.5 text-[clamp(1.55rem,2vw,1.9rem)] leading-[1.08] text-ink">
          <Icon className="mt-1 size-6 shrink-0 text-orange" aria-hidden="true" />
          <span>{headline?.title}</span>
        </h3>
        <p className="text-[0.95rem] leading-relaxed text-ink/70">{headline?.text}</p>
        <Button
          type="button"
          size="lg"
          className="mt-auto w-full pt-1"
          onClick={(event) => open({ serviceId: pole.id, trigger: event.currentTarget })}
        >
          Décrire mon besoin
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      </div>
    </article>
  )
}

function PolePanel({ pole }: { pole: Pole }) {
  const { open } = useAssistant()
  const reduce = useReducedMotion()

  return (
    <div className="overflow-hidden rounded-[2rem] border border-ink/8 bg-ivory p-4 shadow-[0_28px_70px_-44px_rgba(19,34,46,0.45)] sm:p-6">
      <m.div
        key={pole.id}
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="relative overflow-hidden rounded-2xl bg-paper">
          <img
            src={pole.image}
            alt={pole.imageAlt}
            className="aspect-[16/10] w-full object-cover"
            loading="lazy"
            decoding="async"
          />
          <span className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-ivory/92 px-3 py-1.5 text-[0.6875rem] font-semibold tracking-[0.1em] text-ink/70 uppercase backdrop-blur">
            Pôle {pole.index} / 06
          </span>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-start sm:gap-7">
          <div>
            <h3 className="display text-[clamp(1.9rem,2.5vw,2.45rem)] text-ink">{pole.name}</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/70">{pole.tagline}</p>
            <Button
              type="button"
              size="lg"
              className="mt-6 w-full"
              onClick={(event) => open({ serviceId: pole.id, trigger: event.currentTarget })}
            >
              Décrire ce projet
              <ArrowRightIcon aria-hidden="true" />
            </Button>
            <p className="mt-3 text-xs leading-relaxed text-ink/55">
              L’assistant s’ouvre avec « {pole.name} » déjà choisi.
            </p>
          </div>

          <div className="rounded-2xl bg-paper/80 p-4 sm:p-5">
            <p className="type-label text-ink/50">Activités</p>
            <ActivitiesList pole={pole} className="mt-3" />
          </div>
        </div>
      </m.div>
    </div>
  )
}

export function PolesIndex() {
  const { open, isOpen: assistantOpen } = useAssistant()
  const reduce = useReducedMotion()
  const [activeId, setActiveId] = React.useState<PoleId>('renovation')
  // Pôles indépendants : ouvrir un pôle ne referme pas les autres. Ainsi le
  // contenu s’ajoute vers le bas (chaîne continue) au lieu de se rabattre
  // au-dessus, ce qui faisait sauter la vue vers le haut.
  const [openIds, setOpenIds] = React.useState<ReadonlySet<PoleId>>(
    () => new Set<PoleId>(['renovation']),
  )
  const togglePole = (id: PoleId) =>
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const activePole = POLES.find((pole) => pole.id === activeId) ?? POLES[0]
  const featuredPoles = POLES.filter((pole) => pole.featured)

  return (
    <section id="poles" aria-labelledby="poles-titre" className="section-pad bg-paper/70">
      <div className="container-x">
        <Reveal className="mt-10">
          <div className="grid gap-6 md:grid-cols-2">
            {featuredPoles.map((pole) => (
              <FeaturedCard key={pole.id} pole={pole} />
            ))}
          </div>
        </Reveal>

        <Reveal className="mt-14 grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-kicker flex items-center gap-3 text-ink/55">
              <span className="inline-block h-px w-7 bg-orange" aria-hidden="true" />
              Nous vous proposons aussi
            </p>
            <h2
              id="poles-titre"
              className="display mt-4 text-balance text-[clamp(2.7rem,5.6vw,4.9rem)] leading-[1.04] text-ink"
            >
              Ce que nous pouvons faire pour <em className="text-navy">vous.</em>
            </h2>
          </div>
          <p className="max-w-md text-[1.0125rem] leading-relaxed text-ink/70 lg:col-span-5 lg:justify-self-end">
            Parcourez les six pôles d’AHOTON SERVICES. Chaque fiche présente les activités
            concernées et ouvre l’assistant avec le bon pôle déjà sélectionné.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-8 xl:mt-12 xl:grid-cols-12 xl:items-start xl:gap-10">
          <div className="hidden xl:col-span-5 xl:block">
            <ol className="border-t border-ink/12">
              {POLES.map((pole) => {
                const active = pole.id === activeId
                return (
                  <li key={pole.id} className="border-b border-ink/12">
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveId(pole.id)}
                      className={cn(
                        'group relative flex min-h-[4.9rem] w-full items-center gap-4 py-4 pr-4 pl-5 text-left transition-colors',
                        active ? 'bg-ivory' : 'hover:bg-ivory/60',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute inset-y-0 left-0 w-[3px] origin-top rounded-full bg-orange transition-transform duration-300',
                          active ? 'scale-y-100' : 'scale-y-0',
                        )}
                      />
                      <span
                        className={cn(
                          'w-6 shrink-0 text-xs font-semibold tracking-[0.08em] tabular',
                          active ? 'text-orange-deep' : 'text-ink/45',
                        )}
                      >
                        {pole.index}
                      </span>
                      <span
                        className={cn(
                          'display flex-1 text-[clamp(1.65rem,2.3vw,2.05rem)] leading-none',
                          active ? 'text-navy' : 'text-ink',
                        )}
                      >
                        {pole.name}
                        {pole.featured && (
                          <FeaturedBadge className="ml-3 align-middle" />
                        )}
                      </span>
                      <span
                        className={cn(
                          'inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors',
                          active
                            ? 'border-navy bg-navy text-white'
                            : 'border-ink/15 text-ink/50 group-hover:border-navy group-hover:text-navy',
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
            <p className="mt-4 flex items-center gap-2 text-xs text-ink/55">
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
            <ul className="border-t border-ink/12">
              {POLES.map((pole) => {
                const expanded = openIds.has(pole.id)
                const panelId = `pole-panel-${pole.id}`
                return (
                  <li key={pole.id} className="border-b border-ink/12">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => togglePole(pole.id)}
                      className="flex min-h-16 w-full items-center gap-3.5 py-4 text-left"
                    >
                      <span className="w-6 shrink-0 text-xs font-semibold tracking-[0.08em] text-ink/45 tabular">
                        {pole.index}
                      </span>
                      <span className="display flex-1 text-[clamp(1.45rem,5.6vw,2rem)] leading-none text-ink">
                        {pole.name}
                        {pole.featured && (
                          <FeaturedBadge className="ml-3 align-middle" />
                        )}
                      </span>
                      <span
                        className={cn(
                          'inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors',
                          expanded
                            ? 'border-navy bg-navy text-white'
                            : 'border-ink/15 text-ink/55',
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
                        <div className="pb-7 sm:pl-9">
                          <div className="grid gap-5 sm:grid-cols-[minmax(0,230px)_minmax(0,1fr)] sm:items-start">
                            <div className="overflow-hidden rounded-2xl bg-paper">
                              <img
                                src={pole.image}
                                alt={pole.imageAlt}
                                className="aspect-[4/3] w-full object-cover"
                                loading="lazy"
                                decoding="async"
                              />
                            </div>
                            <div>
                              <p className="text-[0.95rem] leading-relaxed text-ink/70">
                                {pole.tagline}
                              </p>
                              <p className="type-label mt-4 text-ink/50">Activités</p>
                              <ActivitiesList pole={pole} className="mt-2.5" />
                              <Button
                                type="button"
                                size="lg"
                                className="mt-5 w-full sm:w-auto"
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
            <p className="mt-4 text-xs leading-relaxed text-ink/55">
              Touchez un pôle pour lire ses activités, puis « Décrire ce projet » pour ouvrir
              l’assistant avec ce choix.{' '}
              <button
                type="button"
                className="min-h-11 font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy"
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
