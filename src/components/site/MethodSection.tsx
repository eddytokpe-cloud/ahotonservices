import { ArrowRightIcon } from 'lucide-react'
import { useAssistant } from '@/components/assistant/AssistantProvider'
import { Button } from '@/components/ui/button'
import { METHOD_STEPS } from '@/lib/site'
import { Reveal } from './Reveal'

const FIVE_QUESTIONS = [
  'Quel service ?',
  'Votre besoin',
  'Le lieu',
  'Le délai',
  'Vos coordonnées',
]

export function MethodSection() {
  const { open } = useAssistant()

  return (
    <section
      id="methode"
      aria-labelledby="methode-titre"
      className="on-dark relative overflow-hidden bg-blueprint-dark section-pad text-ivory"
    >
      <div className="container-x">
        <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-kicker flex items-center gap-3 text-orange">
              <span className="inline-block h-px w-8 bg-orange" aria-hidden="true" />
              La méthode, sans chatbot
            </p>
            <h2
              id="methode-titre"
              className="display mt-4 text-[clamp(2.65rem,5.6vw,5rem)] leading-[0.95] text-ivory"
            >
              Cinq questions.
              <br />
              <span className="text-orange">Un message prêt.</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-[1.0125rem] leading-relaxed text-ivory/75">
              Pas de formulaire interminable, pas de compte, pas d’intelligence artificielle. Un
              parcours guidé transforme votre besoin en message clair pour WhatsApp.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="border-ivory/35 text-ivory hover:border-ivory hover:bg-ivory/10"
                onClick={(event) => open({ trigger: event.currentTarget })}
              >
                Ouvrir l’assistant
                <ArrowRightIcon aria-hidden="true" />
              </Button>
              <span className="text-sm text-ivory/60">Environ une minute · réponses modifiables</span>
            </div>
          </div>
        </Reveal>

        <ol className="relative mt-12 grid gap-9 md:mt-14 md:grid-cols-4 md:gap-7 lg:gap-9">
          <span
            aria-hidden="true"
            className="absolute top-[5px] right-0 left-0 hidden h-px bg-ivory/20 md:block"
          />
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[5px] w-px bg-ivory/15 md:hidden"
          />
          {METHOD_STEPS.map((step, index) => (
            <li key={step.number} className="relative pl-8 md:pl-0 md:pt-10">
              <span
                aria-hidden="true"
                className="absolute top-1.5 left-0 size-3 rounded-full border-2 border-orange bg-ink md:top-[0] md:left-0"
              />
              <Reveal delay={index * 0.06}>
                <span className="type-label text-orange tabular">Étape {step.number}</span>
                <h3 className="display mt-3 text-[clamp(1.6rem,2.3vw,2rem)] leading-[1.02] text-ivory">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[30ch] text-[0.95rem] leading-relaxed text-ivory/72">
                  {step.text}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-ivory/15 pt-6 md:mt-14">
          <span className="type-label text-ivory/55">Le parcours en bref</span>
          {FIVE_QUESTIONS.map((question, index) => (
            <span
              key={question}
              className="inline-flex items-center gap-2 font-mono text-[0.6875rem] font-medium tracking-[0.08em] text-ivory/70 uppercase"
            >
              <span className="text-orange tabular">0{index + 1}</span>
              {question}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
