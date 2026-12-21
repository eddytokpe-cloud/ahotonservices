import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRightIcon } from 'lucide-react'
import { LEGAL, PHONE_DISPLAY, PHONE_TEL } from '@/lib/site'
import { Reveal } from './Reveal'

type Fact = {
  label: string
  value: ReactNode
}

const FACTS: Fact[] = [
  { label: 'Raison sociale', value: 'AHOTON SERVICES' },
  { label: 'Forme juridique', value: 'Entreprise individuelle' },
  { label: 'Mode d’exploitation', value: 'Exploitation directe' },
  { label: 'Gérant', value: LEGAL.manager },
  {
    label: 'RCCM',
    value: (
      <span className="font-mono text-[0.85rem] font-medium tracking-[0.01em]">{LEGAL.rccm}</span>
    ),
  },
  { label: 'Greffe', value: LEGAL.registry },
  { label: 'Immatriculation', value: LEGAL.registeredOn },
  { label: 'Établissement', value: LEGAL.addressFull },
  {
    label: 'Téléphone',
    value: (
      <a
        href={`tel:${PHONE_TEL}`}
        className="inline-flex min-h-11 items-center rounded-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        {PHONE_DISPLAY}
      </a>
    ),
  },
  {
    label: 'E-mail',
    value: (
      <a
        href={`mailto:${LEGAL.email}`}
        className="inline-flex min-h-11 items-center rounded-sm font-semibold break-all text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        {LEGAL.email}
      </a>
    ),
  },
]

export function AboutSection() {
  return (
    <section id="apropos" aria-labelledby="apropos-titre" className="section-pad bg-ivory">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <Reveal className="lg:col-span-5">
            <p className="type-kicker flex items-center gap-3 text-ink/65">
              <span className="inline-block h-px w-8 bg-orange" aria-hidden="true" />
              À propos — AHOTON SERVICES
            </p>
            <h2
              id="apropos-titre"
              className="display mt-4 text-[clamp(2.65rem,5.3vw,4.75rem)] leading-[0.95] text-ink"
            >
              De Gbodjè,
              <br />
              <span className="text-navy">pour vos projets.</span>
            </h2>

            <div className="mt-6 space-y-4 text-[1.0125rem] leading-relaxed text-ink/78">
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
              <span className="logo-plaque h-14">
                <img src="/ahoton-logo.webp" alt="Logo AHOTON SERVICES" />
              </span>
              <Link
                to="/mentions-legales"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                Mentions légales et activités déclarées
                <ArrowUpRightIcon className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            <p className="mt-5 max-w-md border-l-2 border-orange pl-4 text-sm leading-relaxed text-ink/70">
              Les six pôles présentés sur ce site regroupent les services proposés. La liste des
              activités inscrites au RCCM figure dans les mentions légales.
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="border border-ink/15 bg-paper/80">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/12 px-5 py-4 sm:px-7">
                <span className="logo-plaque h-12">
                  <img src="/ahoton-logo.webp" alt="" aria-hidden="true" />
                </span>
                <span className="type-label text-ink/60">Fiche d’identité</span>
              </div>
              <dl className="divide-y divide-ink/12 px-5 sm:px-7">
                {FACTS.map((fact) => (
                  <div
                    key={fact.label}
                    className="grid gap-1 py-3.5 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:gap-4"
                  >
                    <dt className="type-label pt-1 text-ink/60">{fact.label}</dt>
                    <dd className="text-[0.95rem] leading-relaxed text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="border-t border-ink/12 px-5 py-4 text-xs leading-relaxed text-ink/60 sm:px-7">
                Vingt activités sont déclarées au RCCM. Elles sont reproduites telles quelles sur
                la page des mentions légales.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
