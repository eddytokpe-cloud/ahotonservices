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
      className="on-dark relative overflow-hidden bg-night section-pad text-ivory"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full bg-orange/10 blur-3xl"
      />
      <div className="container-x relative">
        <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-kicker flex items-center gap-3 text-orange">
              <span className="inline-block h-px w-7 bg-orange" aria-hidden="true" />
              La méthode, sans détour
            </p>
            <h2
              id="methode-titre"
              className="display mt-4 text-[clamp(2.7rem,5.6vw,4.9rem)] text-ivory"
            >
              Cinq questions.
              <br />
              <em className="text-orange">Un message prêt.</em>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-[1.0125rem] leading-relaxed text-ivory/70">
              Pas de formulaire interminable, pas de compte, pas d’intelligence artificielle. Un
              parcours guidé transforme votre besoin en message clair pour WhatsApp.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="border-ivory/30 text-ivory hover:border-ivory hover:bg-ivory/10"
                onClick={(event) => open({ trigger: event.currentTarget })}
              >
                Ouvrir l’assistant
                <ArrowRightIcon aria-hidden="true" />
              </Button>
              <span className="text-sm text-ivory/55">
                Environ une minute · réponses modifiables
              </span>
            </div>
          </div>
        </Reveal>

        <ol className="mt-12 grid gap-8 md:mt-16 md:grid-cols-4 md:gap-6 lg:gap-9">
          {METHOD_STEPS.map((step, index) => (
            <li key={step.number}>
              <Reveal delay={index * 0.06} className="border-t border-ivory/15 pt-6">
                <span className="display block text-[2.4rem] leading-none text-orange/90">
                  {step.number}
                </span>
                <h3 className="display mt-4 text-[clamp(1.55rem,2.2vw,1.95rem)] text-ivory">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[32ch] text-[0.95rem] leading-relaxed text-ivory/65">
                  {step.text}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-wrap items-center gap-2.5 border-t border-ivory/12 pt-7 md:mt-14">
          <span className="type-label mr-2 text-ivory/45">Le parcours en bref</span>
          {FIVE_QUESTIONS.map((question, index) => (
            <span
              key={question}
              className="inline-flex items-center gap-2 rounded-full border border-ivory/15 bg-ivory/5 px-3.5 py-1.5 text-xs font-medium text-ivory/75"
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
