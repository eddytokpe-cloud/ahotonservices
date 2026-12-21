import { Link } from '@tanstack/react-router'
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  MailIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
} from 'lucide-react'
import { useAssistant } from '@/components/assistant/AssistantProvider'
import { Button, buttonVariants } from '@/components/ui/button'
import { LEGAL, PHONE_DISPLAY, PHONE_TEL, WHATSAPP_URL } from '@/lib/site'
import { Magnetic } from './Magnetic'
import { Reveal } from './Reveal'

export function ContactBand() {
  const { open } = useAssistant()

  return (
    <section
      id="contact"
      aria-labelledby="contact-titre"
      className="relative overflow-hidden bg-blueprint-paper section-pad"
    >
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <Reveal className="lg:col-span-7">
            <p className="type-kicker flex items-center gap-3 text-ink/65">
              <span className="inline-block h-px w-8 bg-orange" aria-hidden="true" />
              Contact — un premier échange
            </p>
            <h2
              id="contact-titre"
              className="display mt-4 text-[clamp(2.8rem,6vw,5.35rem)] leading-[0.94] text-ink"
            >
              Un projet en tête ?
              <br />
              <span className="text-navy">Mettons-le sur le fil.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ink/78">
              Cinq questions suffisent pour préparer votre message. Vous l’envoyez depuis votre
              WhatsApp ; nous revenons vers vous pour préciser la suite, sans engagement.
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
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
                aria-label="Écrire directement à AHOTON SERVICES sur WhatsApp (nouvel onglet)"
              >
                <MessageCircleIcon aria-hidden="true" />
                Écrire sur WhatsApp
              </a>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink/65">
              Le message WhatsApp part uniquement quand vous l’envoyez vous-même. L’assistant,
              lui, ne fait qu’assembler votre résumé.
            </p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="border border-ink/15 bg-ivory p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/12 pb-4">
                <span className="logo-plaque h-12">
                  <img src="/ahoton-logo.webp" alt="" aria-hidden="true" />
                </span>
                <span className="type-label text-ink/60">Coordonnées</span>
              </div>

              <dl className="divide-y divide-ink/12">
                <div className="py-4">
                  <dt className="type-label flex items-center gap-2 text-ink/60">
                    <PhoneIcon className="size-4 text-navy" aria-hidden="true" />
                    WhatsApp & téléphone
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`tel:${PHONE_TEL}`}
                      className="inline-flex min-h-11 items-center rounded-sm text-[1.0625rem] font-semibold text-ink transition-colors hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                    >
                      {PHONE_DISPLAY}
                    </a>
                  </dd>
                </div>

                <div className="py-4">
                  <dt className="type-label flex items-center gap-2 text-ink/60">
                    <MailIcon className="size-4 text-navy" aria-hidden="true" />
                    E-mail
                  </dt>
                  <dd className="mt-1.5">
                    <a
                      href={`mailto:${LEGAL.email}`}
                      className="inline-flex min-h-11 items-center rounded-sm text-[0.975rem] font-semibold break-all text-ink transition-colors hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                    >
                      {LEGAL.email}
                    </a>
                  </dd>
                </div>

                <div className="py-4">
                  <dt className="type-label flex items-center gap-2 text-ink/60">
                    <MapPinIcon className="size-4 text-navy" aria-hidden="true" />
                    Établissement
                  </dt>
                  <dd className="mt-1.5 text-[0.975rem] leading-relaxed text-ink">
                    {LEGAL.addressShort}
                    <span className="mt-1 block">
                      <Link
                        to="/mentions-legales"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy"
                      >
                        Voir l’adresse complète
                        <ArrowUpRightIcon className="size-4 shrink-0" aria-hidden="true" />
                      </Link>
                    </span>
                  </dd>
                </div>

                <div className="py-4">
                  <dt className="type-label text-ink/60">Assistant</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-ink/75">
                    Cinq questions, sans intelligence artificielle. Le résumé est modifiable
                    avant l’envoi sur WhatsApp.
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
