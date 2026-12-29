import { ArrowUpRightIcon } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { buttonVariants } from '@/components/ui/button'
import { FAQ_ITEMS, PHONE_DISPLAY, PHONE_TEL, WHATSAPP_URL } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Reveal } from './Reveal'

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-titre" className="section-pad border-y border-ink/8 bg-paper/70">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <Reveal className="lg:col-span-4">
            <p className="type-kicker flex items-center gap-3 text-ink/55">
              <span className="inline-block h-px w-7 bg-orange" aria-hidden="true" />
              Ce que vous vous demandez
            </p>
            <h2
              id="faq-titre"
              className="display mt-4 text-[clamp(2.7rem,5.1vw,4.4rem)] text-ink"
            >
              Vos vraies questions,
              <br />
              <em className="text-navy">nos réponses claires.</em>
            </h2>
            <p className="mt-5 max-w-sm text-[1.0125rem] leading-relaxed text-ink/70">
              Nettoyage, personnel de confiance, délais, prix : les questions que nos clients nous
              posent vraiment. Pour le reste, écrivez-nous directement.
            </p>

            <div className="mt-8 rounded-3xl border border-ink/8 bg-ivory p-6">
              <p className="type-label text-ink/50">Une autre question ?</p>
              <p className="mt-2 font-medium text-ink">Écrivez-nous sur WhatsApp.</p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: 'outline' }), 'mt-4 w-full sm:w-auto')}
                aria-label="Écrire à AHOTON SERVICES sur WhatsApp (nouvel onglet)"
              >
                Écrire sur WhatsApp
                <ArrowUpRightIcon aria-hidden="true" />
              </a>
              <p className="mt-4 text-sm text-ink/65">
                Ou par téléphone :{' '}
                <a
                  href={`tel:${PHONE_TEL}`}
                  className="inline-flex min-h-11 items-center font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy"
                >
                  {PHONE_DISPLAY}
                </a>
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              defaultValue="faq-0"
              className="border-t border-ink/12"
            >
              {FAQ_ITEMS.map((item, index) => (
                <AccordionItem key={item.question} value={`faq-${index}`}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
