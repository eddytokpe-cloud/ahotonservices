import {
  ArrowDownIcon,
  ArrowRightIcon,
  CheckIcon,
  SparklesIcon,
  StarIcon,
  UsersIcon,
} from 'lucide-react'
import { useAssistant } from '@/components/assistant/AssistantProvider'
import { Button } from '@/components/ui/button'
import { LEGAL } from '@/lib/site'

const HERO_POINTS = ['Cinq questions', 'Aucun compte', 'Message prêt pour WhatsApp'] as const

export function Hero() {
  const { open } = useAssistant()

  return (
    <section aria-labelledby="hero-titre" className="relative overflow-hidden bg-ivory">
      <div className="container-x grid gap-14 pt-10 pb-16 sm:pt-14 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-16 lg:pb-24">
        <div className="lg:col-span-7">
          <p className="type-kicker flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ink/60">
            <span className="inline-block size-2 rounded-full bg-orange" aria-hidden="true" />
            <span>AHOTON SERVICES</span>
            <span className="text-ink/30" aria-hidden="true">
              —
            </span>
            <span>Gbodjè, Abomey-Calavi</span>
          </p>

          <h1
            id="hero-titre"
            className="display mt-6 text-[clamp(2.85rem,6vw,5.25rem)] text-ink"
          >
            <span className="hero-line">
              <span>Entretien, nettoyage,</span>
            </span>
            <span className="hero-line">
              <span>
                recrutement <em className="text-navy">&amp; formation</em>
              </span>
            </span>
          </h1>

          <ul className="mt-6 flex flex-wrap gap-2.5" aria-label="Nos deux activités principales">
            <li className="inline-flex min-h-11 items-center gap-2 rounded-full bg-navy py-2 pr-4 pl-3 text-sm font-semibold text-white shadow-[0_14px_30px_-16px_rgba(12,63,102,0.7)]">
              <SparklesIcon className="size-4 shrink-0" aria-hidden="true" />
              Entretien &amp; nettoyage — entreprise et domicile
            </li>
            <li className="inline-flex min-h-11 items-center gap-2 rounded-full bg-orange py-2 pr-4 pl-3 text-sm font-semibold text-white shadow-[0_14px_30px_-16px_rgba(242,106,27,0.7)]">
              <UsersIcon className="size-4 shrink-0" aria-hidden="true" />
              Recrutement &amp; formation du personnel
            </li>
          </ul>

          <div className="hero-sub mt-7 max-w-xl">
            <p className="text-[1.0625rem] leading-relaxed text-ink/75 sm:text-[1.125rem]">
              Des locaux impeccables, des domiciles soignés, des équipes recrutées et formées à vos
              côtés : <strong className="font-semibold text-ink">l’entretien ménager</strong> et le{' '}
              <strong className="font-semibold text-ink">placement de personnel</strong> font notre
              fierté à Gbodjè, Abomey-Calavi. Décrivez votre besoin en quelques questions,
              l’assistant prépare votre message WhatsApp.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                type="button"
                size="lg"
                className="w-full px-7 sm:w-auto"
                onClick={(event) => open({ trigger: event.currentTarget })}
              >
                Décrire mon projet
                <ArrowRightIcon aria-hidden="true" />
              </Button>
              <a
                href="#poles"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink/20 bg-transparent px-6 py-3.5 text-base leading-none font-semibold text-ink transition-colors hover:border-navy hover:bg-white"
              >
                Voir les six pôles
                <ArrowDownIcon className="size-[1.125rem] shrink-0" aria-hidden="true" />
              </a>
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/70">
              {HERO_POINTS.map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <CheckIcon
                    className="size-4 shrink-0 text-navy"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-8 text-xs leading-relaxed tracking-[0.04em] text-ink/55">
            Entreprise individuelle · RCCM {LEGAL.rccm}
          </p>
        </div>

        <div className="hero-media relative lg:col-span-5">
          <div className="relative mx-auto w-full max-w-[480px] pb-12 lg:max-w-none">
            <div className="ml-auto w-[86%] overflow-hidden rounded-[2rem] bg-paper shadow-[0_34px_90px_-40px_rgba(19,34,46,0.55)]">
              <img
                src="/photos/hero-transport.jpg"
                alt="Préparation d’une tournée de livraison de colis à Abomey-Calavi."
                className="aspect-[4/5] w-full object-cover"
                fetchPriority="high"
                decoding="async"
              />
            </div>

            <div className="absolute bottom-0 left-0 w-[48%] overflow-hidden rounded-2xl border-[5px] border-ivory bg-paper shadow-[0_22px_55px_-26px_rgba(19,34,46,0.6)]">
              <img
                src="/photos/nettoyage.jpg"
                alt="Agent AHOTON SERVICES nettoyant une table basse au domicile d’un client."
                className="aspect-[4/3] w-full object-cover"
                decoding="async"
              />
            </div>

            <div className="absolute top-5 left-0 inline-flex items-center gap-2 rounded-full border border-ink/8 bg-ivory/95 px-4 py-2 text-xs font-semibold text-ink shadow-[0_12px_30px_-14px_rgba(19,34,46,0.45)] backdrop-blur sm:top-6">
              <StarIcon className="size-3.5 shrink-0 text-orange" aria-hidden="true" />
              Entretien &amp; recrutement — nos métiers phares
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
