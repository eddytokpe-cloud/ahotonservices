import { ArrowUpRightIcon } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { buttonVariants } from '@/components/ui/button'
import { FAQ_ITEMS, PHONE_DISPLAY, PHONE_TEL, WHATSAPP_URL } from '@/lib/site'
import { Reveal } from './Reveal'

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-titre" className="section-pad border-y border-ink/10 bg-paper/65">
      <div className="container-x">
        <div className="grid gap-9 lg:grid-cols-12 lg:items-start lg:gap-12">
          <Reveal className="lg:col-span-4">
            <p className="type-kicker flex items-center gap-3 text-ink/65">
              <span className="inline-block h-px w-8 bg-orange" aria-hidden="true" />
              Questions fréquentes
            </p>
            <h2
              id="faq-titre"
              className="display mt-4 text-[clamp(2.65rem,5.1vw,4.6rem)] leading-[0.95] text-ink"
            >
              Les réponses
              <br />
              <span className="text-navy">avant de commencer.</span>
            </h2>
            <p className="mt-5 max-w-sm text-[1.0125rem] leading-relaxed text-ink/75">
              L’essentiel sur AHOTON SERVICES, l’assistant et vos informations. Pour le reste,
              écrivez-nous directement.
            </p>

            <div className="mt-7 border border-ink/15 bg-ivory p-5">
              <p className="type-label text-ink/60">Une autre question ?</p>
              <p className="mt-2 font-medium text-ink">Écrivez-nous sur WhatsApp.</p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: 'outline' }) + ' mt-4 w-full sm:w-auto'}
                aria-label="Écrire à AHOTON SERVICES sur WhatsApp (nouvel onglet)"
              >
                Écrire sur WhatsApp
                <ArrowUpRightIcon aria-hidden="true" />
              </a>
              <p className="mt-3 text-sm text-ink/70">
                Ou par téléphone :{' '}
                <a
                  href={`tel:${PHONE_TEL}`}
                  className="inline-flex min-h-11 items-center rounded-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy"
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
              className="border-t border-ink/15"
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
