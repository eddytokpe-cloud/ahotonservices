import { Link } from '@tanstack/react-router'
import { MailIcon, MapPinIcon, PhoneIcon } from 'lucide-react'
import {
  CONTACT_EMAIL,
  LEGAL,
  NAV_SECTIONS,
  PHONE_DISPLAY,
  PHONE_TEL,
} from '@/lib/site'
import { LogoPlaque } from './LogoPlaque'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="on-dark relative overflow-hidden border-t border-ivory/10 bg-blueprint-dark text-ivory">
      <div className="container-x pt-14 pb-8 sm:pt-16">
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center rounded-sm"
              aria-label="AHOTON SERVICES — Accueil"
            >
              <LogoPlaque className="h-12" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/75">
              Six pôles à Gbodjè, Abomey-Calavi. Un assistant guidé en cinq questions pour
              préparer votre message WhatsApp et un échange direct pour préciser votre demande.
            </p>
            <p className="mt-5 font-mono text-[0.6875rem] leading-relaxed font-medium tracking-[0.08em] text-ivory/60 uppercase">
              Entreprise individuelle · RCCM {LEGAL.rccm}
            </p>
          </div>

          <nav aria-label="Plan du site" className="md:col-span-3">
            <h2 className="type-label text-ivory/55">Explorer</h2>
            <ul className="mt-4 space-y-1">
              {NAV_SECTIONS.map((section) => (
                <li key={section.id}>
                  <Link
                    to="/"
                    hash={section.id}
                    className="inline-flex min-h-10 items-center rounded-sm text-sm text-ivory/80 transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
                  >
                    {section.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <h2 className="type-label text-ivory/55">Nous joindre</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a
                  href={`tel:${PHONE_TEL}`}
                  className="inline-flex min-h-10 items-center gap-2.5 rounded-sm text-ivory/85 transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
                >
                  <PhoneIcon className="size-4 shrink-0 text-orange" aria-hidden="true" />
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex min-h-10 items-center gap-2.5 rounded-sm text-ivory/85 transition-colors hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
                >
                  <MailIcon className="size-4 shrink-0 text-orange" aria-hidden="true" />
                  <span className="break-all">{CONTACT_EMAIL}</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5 pt-1 leading-relaxed text-ivory/80">
                <MapPinIcon className="mt-1 size-4 shrink-0 text-orange" aria-hidden="true" />
                <span>{LEGAL.addressShort}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} AHOTON SERVICES · {LEGAL.addressShort}
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            <li>
              <Link
                to="/mentions-legales"
                className="inline-flex min-h-9 items-center rounded-sm underline decoration-ivory/30 underline-offset-4 transition-colors hover:text-ivory hover:decoration-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
              >
                Mentions légales
              </Link>
            </li>
            <li>
              <Link
                to="/confidentialite"
                className="inline-flex min-h-9 items-center rounded-sm underline decoration-ivory/30 underline-offset-4 transition-colors hover:text-ivory hover:decoration-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
              >
                Confidentialité
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
