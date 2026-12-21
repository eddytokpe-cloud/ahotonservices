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
import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

export function ContactBand() {
  const { open } = useAssistant()

  return (
    <section id="contact" aria-labelledby="contact-titre" className="section-pad bg-ivory">
      <div className="container-x">
        <Reveal>
          <div className="on-dark relative overflow-hidden rounded-[2.5rem] bg-navy px-6 py-12 text-ivory sm:px-10 sm:py-14 lg:px-16 lg:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -right-20 size-[26rem] rounded-full bg-orange/20 blur-3xl"
            />
            <div className="relative grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
              <div className="lg:col-span-7">
                <p className="type-kicker flex items-center gap-3 text-orange">
                  <span className="inline-block h-px w-7 bg-orange" aria-hidden="true" />
                  Contact — un premier échange
                </p>
                <h2
                  id="contact-titre"
                  className="display mt-4 text-[clamp(2.8rem,5.8vw,5.1rem)] text-ivory"
                >
                  Un projet en tête ?
                  <br />
                  <em className="text-orange">Parlons-en simplement.</em>
                </h2>
                <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ivory/70">
                  Cinq questions suffisent pour préparer votre message. Vous l’envoyez depuis votre
                  WhatsApp ; nous revenons vers vous pour préciser la suite, sans engagement.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button
                    type="button"
                    size="lg"
                    className="w-full border-ivory bg-ivory px-7 text-navy hover:border-white hover:bg-white sm:w-auto"
                    onClick={(event) => open({ trigger: event.currentTarget })}
                  >
                    Décrire mon projet
                    <ArrowRightIcon aria-hidden="true" />
                  </Button>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'lg' }),
                      'border-ivory/35 text-ivory hover:border-ivory hover:bg-ivory/10',
                    )}
                    aria-label="Écrire directement à AHOTON SERVICES sur WhatsApp (nouvel onglet)"
                  >
                    <MessageCircleIcon aria-hidden="true" />
                    Écrire sur WhatsApp
                  </a>
                </div>

                <p className="mt-6 max-w-lg text-sm leading-relaxed text-ivory/55">
                  Le message WhatsApp part uniquement quand vous l’envoyez vous-même. L’assistant,
                  lui, ne fait qu’assembler votre résumé.
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-ivory/15 bg-white/[0.06] p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ivory/12 pb-4">
                    <span className="logo-plaque h-11">
                      <img src="/ahoton-logo.webp" alt="" aria-hidden="true" />
                    </span>
                    <span className="type-label text-ivory/50">Coordonnées</span>
                  </div>

                  <dl className="divide-y divide-ivory/10">
                    <div className="py-4">
                      <dt className="type-label flex items-center gap-2 text-ivory/50">
                        <PhoneIcon className="size-4 text-orange" aria-hidden="true" />
                        WhatsApp & téléphone
                      </dt>
                      <dd className="mt-1.5">
                        <a
                          href={`tel:${PHONE_TEL}`}
                          className="inline-flex min-h-11 items-center text-[1.0625rem] font-semibold text-ivory transition-colors hover:text-orange"
                        >
                          {PHONE_DISPLAY}
                        </a>
                      </dd>
                    </div>

                    <div className="py-4">
                      <dt className="type-label flex items-center gap-2 text-ivory/50">
                        <MailIcon className="size-4 text-orange" aria-hidden="true" />
                        E-mail
                      </dt>
                      <dd className="mt-1.5">
                        <a
                          href={`mailto:${LEGAL.email}`}
                          className="inline-flex min-h-11 items-center text-[0.975rem] font-semibold break-all text-ivory transition-colors hover:text-orange"
                        >
                          {LEGAL.email}
                        </a>
                      </dd>
                    </div>

                    <div className="py-4">
                      <dt className="type-label flex items-center gap-2 text-ivory/50">
                        <MapPinIcon className="size-4 text-orange" aria-hidden="true" />
                        Établissement
                      </dt>
                      <dd className="mt-1.5 text-[0.975rem] leading-relaxed text-ivory">
                        {LEGAL.addressShort}
                        <span className="mt-1 block">
                          <Link
                            to="/mentions-legales"
                            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ivory/85 underline decoration-ivory/30 underline-offset-4 transition-colors hover:text-white hover:decoration-ivory"
                          >
                            Voir l’adresse complète
                            <ArrowUpRightIcon className="size-4 shrink-0" aria-hidden="true" />
                          </Link>
                        </span>
                      </dd>
                    </div>

                    <div className="py-4">
                      <dt className="type-label text-ivory/50">Assistant</dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-ivory/70">
                        Cinq questions, sans intelligence artificielle. Le résumé est modifiable
                        avant l’envoi sur WhatsApp.
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
