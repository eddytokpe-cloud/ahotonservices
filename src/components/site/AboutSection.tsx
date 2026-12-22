import { Link } from '@tanstack/react-router'
import { ArrowUpRightIcon } from 'lucide-react'
import { CONTACT_EMAIL, PHONE_DISPLAY, PHONE_TEL } from '@/lib/site'
import { Reveal } from './Reveal'

export function AboutSection() {
  return (
    <section id="apropos" aria-labelledby="apropos-titre" className="section-pad bg-ivory">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          <Reveal className="lg:col-span-5">
            <p className="type-kicker flex items-center gap-3 text-ink/55">
              <span className="inline-block h-px w-7 bg-orange" aria-hidden="true" />
              À propos — AHOTON SERVICES
            </p>
            <h2
              id="apropos-titre"
              className="display mt-4 text-[clamp(2.7rem,5.3vw,4.6rem)] text-ink"
            >
              De Gbodjè,
              <br />
              pour vos <em className="text-navy">projets.</em>
            </h2>

            <div className="mt-6 space-y-4 text-[1.0125rem] leading-relaxed text-ink/70">
              <p>
                AHOTON SERVICES est une entreprise individuelle béninoise établie à Gbodjè,
                Abomey-Calavi. Elle réunit sous un même nom six familles de services, du mobilier
                de salon à la livraison de colis, pour vous éviter de multiplier les
                interlocuteurs.
              </p>
              <p>
                Ici, pas de vitrine à rallonge : un sommaire clair, un assistant qui pose les
                bonnes questions et un échange direct sur WhatsApp pour préciser votre demande.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <span className="logo-plaque h-12">
                <img src="/ahoton-logo.webp" alt="Logo AHOTON SERVICES" />
              </span>
              <Link
                to="/mentions-legales"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy"
              >
                Mentions légales et activités déclarées
                <ArrowUpRightIcon className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-6 max-w-md border-l-2 border-orange pl-4 text-sm leading-relaxed text-ink/60">
              Les six pôles présentés sur ce site regroupent les services proposés. La liste des
              activités inscrites au RCCM figure dans les mentions légales.
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="relative mx-auto max-w-[560px] pb-16 sm:pb-20 lg:max-w-none lg:pb-14">
              <div className="ml-auto w-[84%] overflow-hidden rounded-[2rem] bg-paper shadow-[0_30px_80px_-46px_rgba(19,34,46,0.5)]">
                <img
                  src="/photos/about-cotonou.jpg"
                  alt="Rue animée de Cotonou, au Bénin."
                  className="aspect-[4/5] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="absolute bottom-0 left-0 w-[50%] overflow-hidden rounded-2xl border-[5px] border-ivory bg-paper shadow-[0_22px_55px_-26px_rgba(19,34,46,0.55)] sm:w-[44%]">
                <img
                  src="/photos/about-fabrics.jpg"
                  alt="Tissus et finitions d’un atelier de couture."
                  className="aspect-[4/3] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.05} className="mt-12 lg:mt-14">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-3 border-t border-ink/12 pt-6">
            <span className="inline-flex items-center gap-3">
              <span className="type-label text-ink/50">Téléphone</span>
              <a
                href={`tel:${PHONE_TEL}`}
                className="inline-flex min-h-11 items-center font-semibold break-all text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy"
              >
                {PHONE_DISPLAY}
              </a>
            </span>
            <span className="inline-flex items-center gap-3">
              <span className="type-label text-ink/50">E-mail</span>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-11 items-center font-semibold break-all text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy"
              >
                {CONTACT_EMAIL}
              </a>
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
