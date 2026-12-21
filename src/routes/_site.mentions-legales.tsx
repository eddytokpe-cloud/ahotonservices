import type { ReactNode } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { LegalPage, LegalSection } from '@/components/site/LegalPage'
import { buildHead } from '@/lib/seo'
import { LEGAL, PHONE_DISPLAY, PHONE_TEL, RCCM_ACTIVITIES } from '@/lib/site'

export const Route = createFileRoute('/_site/mentions-legales')({
  head: () =>
    buildHead({
      title: 'Mentions légales — AHOTON SERVICES',
      description:
        'Éditeur, immatriculation RCCM, activités déclarées, hébergement et propriété intellectuelle du site AHOTON SERVICES à Gbodjè, Abomey-Calavi.',
      path: '/mentions-legales',
    }),
  component: MentionsLegalesPage,
})

const IDENTITY_ROWS: readonly { label: string; value: ReactNode }[] = [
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
  { label: 'Date d’immatriculation', value: LEGAL.registeredOn },
  { label: 'Établissement', value: LEGAL.addressFull },
  {
    label: 'Téléphone',
    value: (
      <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
    ),
  },
  {
    label: 'E-mail',
    value: <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>,
  },
]

function MentionsLegalesPage() {
  return (
    <LegalPage
      eyebrow="Informations légales"
      title="Mentions légales"
      intro="Qui édite ce site, comment joindre AHOTON SERVICES et quelles activités sont inscrites au RCCM."
    >
      <LegalSection id="editeur" number="01" title="Éditeur du site">
        <p>
          Le présent site est édité par <strong>AHOTON SERVICES</strong>, entreprise individuelle
          exploitée en exploitation directe, immatriculée au Registre du commerce et du crédit
          mobilier sous le numéro <strong>{LEGAL.rccm}</strong>.
        </p>
        <dl className="grid gap-x-6 gap-y-3 rounded-2xl border border-ink/10 bg-paper/70 p-4 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:p-5">
          {IDENTITY_ROWS.map((row) => (
            <div key={row.label} className="contents">
              <dt className="type-label pt-0.5 text-ink/60">{row.label}</dt>
              <dd className="text-[0.95rem] leading-relaxed text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p>
          Le responsable de la publication est {LEGAL.manager}, en sa qualité de gérant de
          l’entreprise.
        </p>
      </LegalSection>

      <LegalSection id="activites" number="02" title="Activités déclarées au RCCM">
        <p>
          Les activités inscrites au Registre du commerce et du crédit mobilier sont les
          suivantes :
        </p>
        <ul className="grid gap-x-8 gap-y-2 rounded-2xl border border-ink/10 bg-paper/70 p-4 sm:grid-cols-2 sm:p-5">
          {RCCM_ACTIVITIES.map((activity) => (
            <li key={activity} className="flex gap-2.5 text-[0.925rem] leading-snug text-ink/85">
              <span className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-orange" aria-hidden="true" />
              <span>{activity}</span>
            </li>
          ))}
        </ul>
        <p>
          Le site regroupe ces activités en six pôles de présentation. Cette organisation
          éditoriale ne modifie pas la liste inscrite au RCCM.
        </p>
      </LegalSection>

      <LegalSection id="hebergement" number="03" title="Hébergement et services techniques">
        <p>
          Le site est hébergé par Vercel Inc. (États-Unis). La base de données des demandes et
          l’authentification de l’espace d’administration reposent sur Supabase. Les messages
          WhatsApp sont échangés au moyen du service WhatsApp de Meta lorsque vous choisissez de
          les envoyer depuis votre propre compte.
        </p>
      </LegalSection>

      <LegalSection id="propriete-intellectuelle" number="04" title="Propriété intellectuelle">
        <p>
          L’ensemble des contenus de ce site — textes, photographies, visuels, logo, mise en page
          et code — est protégé par le droit de la propriété intellectuelle. Toute reproduction
          ou réutilisation, totale ou partielle, sans autorisation écrite préalable d’AHOTON
          SERVICES est interdite.
        </p>
        <p>
          La dénomination « AHOTON SERVICES » et son logo ne peuvent être utilisés d’une manière
          laissant croire à une affiliation ou à un partenariat sans accord préalable.
        </p>
      </LegalSection>

      <LegalSection id="responsabilite" number="05" title="Informations et responsabilité">
        <p>
          Les informations publiées sont fournies à titre indicatif et peuvent évoluer. Elles ne
          constituent ni une offre contractuelle ni un engagement de délai ou de prix. Seuls les
          échanges directs avec AHOTON SERVICES permettent de préciser les prestations possibles
          et leurs conditions.
        </p>
        <p>
          Les liens vers des services tiers, notamment WhatsApp, sont proposés pour faciliter la
          prise de contact. Leur utilisation relève des conditions propres à ces services.
        </p>
      </LegalSection>

      <LegalSection id="donnees" number="06" title="Données personnelles">
        <p>
          Les informations transmises au moyen de l’assistant servent uniquement à répondre à
          votre demande. Le détail des traitements, des destinataires et de vos droits figure
          dans la politique de confidentialité.
        </p>
        <p>
          Consulter la <Link to="/confidentialite">politique de confidentialité</Link>.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="07" title="Nous écrire">
        <p>
          Pour toute question sur ce site ou sur ces mentions :{' '}
          <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>, par téléphone ou WhatsApp au{' '}
          <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>, ou par courrier à l’adresse de
          l’établissement : {LEGAL.addressFull}.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
