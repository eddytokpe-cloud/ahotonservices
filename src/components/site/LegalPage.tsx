import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'
import { LEGAL_LAST_UPDATED } from '@/lib/site'

export function LegalPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string
  title: string
  intro: string
  children: ReactNode
}) {
  return (
    <article>
      <header className="border-b border-ink/12 bg-blueprint">
        <div className="container-x py-8 sm:py-12">
          <Link
            to="/"
            className="type-label inline-flex min-h-11 items-center gap-2 rounded-sm text-ink/70 transition-colors hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
            Retour à l’accueil
          </Link>
          <p className="type-kicker mt-5 flex items-center gap-3 text-ink/65">
            <span className="inline-block h-px w-8 bg-orange" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="display mt-4 max-w-4xl text-[clamp(2.75rem,6.2vw,5.2rem)] leading-[0.94] text-ink">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-ink/75">{intro}</p>
          <p className="mt-5 font-mono text-[0.6875rem] leading-relaxed font-medium tracking-[0.08em] text-ink/60 uppercase">
            Dernière mise à jour : {LEGAL_LAST_UPDATED}
          </p>
        </div>
      </header>

      <div className="container-x py-9 sm:py-12">
        <div className="max-w-3xl">{children}</div>
      </div>
    </article>
  )
}

export function LegalSection({
  id,
  number,
  title,
  children,
}: {
  id: string
  number: string
  title: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titre`}
      className="mt-8 border-t border-ink/12 pt-8 first:mt-0 first:border-t-0 first:pt-0"
    >
      <div className="flex items-baseline gap-4">
        <span className="type-label shrink-0 text-orange-deep tabular">{number}</span>
        <h2
          id={`${id}-titre`}
          className="text-[1.3rem] leading-snug font-semibold tracking-[-0.01em] text-ink sm:text-[1.45rem]"
        >
          {title}
        </h2>
      </div>
      <div className="legal-copy mt-4 space-y-3.5 text-[0.975rem] leading-relaxed text-ink/80 sm:pl-10">
        {children}
      </div>
    </section>
  )
}
