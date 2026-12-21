import { ArrowDownIcon, ArrowRightIcon, CheckIcon } from 'lucide-react'
import { useAssistant } from '@/components/assistant/AssistantProvider'
import { HeroIllustration } from '@/components/illustrations'
import { Button } from '@/components/ui/button'
import { LEGAL, POLES } from '@/lib/site'
import { Magnetic } from './Magnetic'

export function Hero() {
  const { open } = useAssistant()

  return (
    <section aria-labelledby="hero-titre" className="relative overflow-hidden bg-blueprint">
      <div className="container-x grid gap-10 pt-9 pb-12 sm:pt-12 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pt-14 lg:pb-16 xl:pt-16 xl:pb-20">
        <div className="lg:col-span-7">
          <p className="type-kicker flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ink/70">
            <span className="inline-block size-2 bg-orange" aria-hidden="true" />
            <span>AHOTON SERVICES</span>
            <span className="text-ink/35" aria-hidden="true">
              /
            </span>
            <span>GBODJÈ, ABOMEY-CALAVI</span>
          </p>

          <h1
            id="hero-titre"
            className="display mt-5 text-[clamp(3.55rem,8.1vw,7.35rem)] leading-[0.92] text-ink"
          >
            <span className="hero-line">
              <span>Un besoin.</span>
            </span>
            <span className="hero-line">
              <span>Six pôles.</span>
            </span>
            <span className="hero-line">
              <span className="text-navy">Un seul fil.</span>
            </span>
          </h1>

          <div className="hero-sub mt-7 max-w-xl">
            <p className="text-[1.0625rem] leading-relaxed text-ink/80 sm:text-[1.125rem]">
              Rénovation, froid, BTP, transport, santé, services : six pôles réunis à Gbodjè,
              Abomey-Calavi. Décrivez votre besoin en cinq questions — l’assistant prépare votre
              message WhatsApp, vous l’envoyez, nous vous répondons.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Magnetic>
                <Button
                  type="button"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={(event) => open({ trigger: event.currentTarget })}
                >
                  Décrire mon projet
                  <ArrowRightIcon aria-hidden="true" />
                </Button>
              </Magnetic>
              <a
                href="#poles"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-ink/25 px-6 py-3.5 text-base leading-none font-semibold text-ink transition-colors hover:border-navy hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                Voir les six pôles
                <ArrowDownIcon className="size-[1.125rem] shrink-0" aria-hidden="true" />
              </a>
            </div>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink/75">
              {['Cinq questions', 'Aucun compte', 'Message prêt pour WhatsApp'].map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <CheckIcon className="size-4 shrink-0 text-navy" strokeWidth={2.5} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-7 font-mono text-[0.6875rem] leading-relaxed font-medium tracking-[0.08em] text-ink/60 uppercase">
            Entreprise individuelle · RCCM {LEGAL.rccm}
          </p>
        </div>

        <div className="relative lg:col-span-5">
          <div className="relative mx-auto w-full max-w-[420px] lg:max-w-none">
            <div className="hidden items-center gap-2 sm:flex sm:justify-end sm:pb-0">
              <span className="type-label mb-3 inline-flex items-center gap-2 border border-ink/15 bg-ivory px-3 py-1.5 text-ink/70">
                <span className="size-1.5 rounded-full bg-orange" aria-hidden="true" />
                {POLES.length} pôles · 1 fil
              </span>
            </div>
            <div className="hero-art-card relative border border-ink/20 bg-paper p-3 sm:p-4">
              <div className="flex items-center justify-between gap-3 pb-3 font-mono text-[0.625rem] font-medium tracking-[0.13em] text-ink/65 uppercase">
                <span>Planche 01</span>
                <span>Besoin → fil → WhatsApp</span>
              </div>
              <div className="border border-ink/15 bg-ivory p-1">
                <HeroIllustration className="block h-auto w-full" />
              </div>
              <p className="pt-3 font-mono text-[0.625rem] leading-relaxed tracking-[0.08em] text-ink/60 uppercase">
                De votre besoin à WhatsApp, sans détour.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
