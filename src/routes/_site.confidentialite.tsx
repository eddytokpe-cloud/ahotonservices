import { createFileRoute } from '@tanstack/react-router'
import { LegalPage, LegalSection } from '@/components/site/LegalPage'
import { buildHead } from '@/lib/seo'
import { LEGAL, PHONE_DISPLAY, PHONE_TEL } from '@/lib/site'

export const Route = createFileRoute('/_site/confidentialite')({
  head: () =>
    buildHead({
      title: 'Politique de confidentialité — AHOTON SERVICES',
      description:
        'Données recueillies par l’assistant AHOTON SERVICES, finalités, destinataires, durée de conservation, sécurité et exercice de vos droits.',
      path: '/confidentialite',
    }),
  component: ConfidentialitePage,
})

function ConfidentialitePage() {
  return (
    <LegalPage
      eyebrow="Vos données"
      title="Politique de confidentialité"
      intro="Ce que deviennent les informations que vous confiez à l’assistant d’AHOTON SERVICES, pourquoi elles sont recueillies et comment exercer vos droits."
    >
      <LegalSection id="responsable" number="01" title="Responsable du traitement">
        <p>
          Le responsable du traitement est <strong>AHOTON SERVICES</strong>, entreprise
          individuelle représentée par son gérant, {LEGAL.manager}. Établissement :{' '}
          {LEGAL.addressFull}.
        </p>
        <p>
          Pour toute question relative à vos données :{' '}
          <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> ou{' '}
          <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>.
        </p>
      </LegalSection>

      <LegalSection id="donnees" number="02" title="Données concernées">
        <p>Lorsque vous utilisez l’assistant, les informations suivantes sont recueillies :</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-navy">
          <li>le service choisi et, le cas échéant, la description de votre besoin ;</li>
          <li>le lieu du projet et le délai souhaité ;</li>
          <li>votre prénom et votre numéro WhatsApp ;</li>
          <li>votre consentement, ainsi que la date et l’heure de celui-ci.</li>
        </ul>
        <p>
          Chaque demande enregistrée est accompagnée de sa date de réception, de la page d’origine
          sur le site et de son statut de suivi. Pour limiter les envois abusifs, l’assistant
          contrôle aussi un champ piège, l’ancienneté du formulaire et un compteur d’envois par
          adresse IP conservé temporairement en mémoire : cette adresse IP n’est pas enregistrée
          dans la base des demandes.
        </p>
        <p>
          Le site ne propose pas de compte visiteur et n’utilise aucun cookie publicitaire ni
          outil de mesure d’audience. Seul l’espace d’administration autorisé conserve une
          session d’authentification dans le stockage local du navigateur.
        </p>
      </LegalSection>

      <LegalSection id="finalites" number="03" title="Pourquoi ces données sont traitées">
        <p>
          Les informations de l’assistant servent uniquement à préparer votre message WhatsApp,
          enregistrer votre demande et vous répondre afin de préciser votre besoin. Leur
          traitement repose sur votre consentement, exprimé par la case à cocher avant l’envoi.
        </p>
        <p>
          L’assistant suit cinq questions fixes et n’utilise aucune intelligence artificielle. Vos
          réponses ne servent à aucune prospection commerciale, à aucun profilage et à aucune
          décision automatisée.
        </p>
      </LegalSection>

      <LegalSection id="destinataires" number="04" title="Qui peut accéder à vos données">
        <p>Les demandes sont accessibles uniquement :</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-navy">
          <li>aux personnes autorisées d’AHOTON SERVICES, au moyen de l’espace d’administration protégé ;</li>
          <li>à Supabase, pour l’hébergement de la base de données et l’authentification de cet espace ;</li>
          <li>à Vercel, pour l’hébergement et la diffusion du site.</li>
        </ul>
        <p>
          Lorsque vous appuyez sur « Envoyer » dans WhatsApp, le message est transmis par votre
          propre compte WhatsApp et relève également des conditions d’utilisation de Meta. Aucune
          donnée n’est vendue, louée ou transmise à des fins publicitaires.
        </p>
      </LegalSection>

      <LegalSection id="conservation" number="05" title="Durée de conservation">
        <p>
          Les demandes sont conservées le temps nécessaire au suivi de votre projet, puis
          supprimées ou anonymisées, sauf obligation légale de conservation. Vous pouvez demander
          la suppression de votre demande à tout moment en écrivant à l’adresse de contact
          ci-dessus.
        </p>
      </LegalSection>

      <LegalSection id="droits" number="06" title="Vos droits">
        <p>
          Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation et
          d’opposition sur les données qui vous concernent. Pour l’exercer, écrivez à{' '}
          <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> ou contactez AHOTON SERVICES par
          téléphone ou WhatsApp au <a href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>. Une preuve
          d’identité peut être demandée en cas de doute raisonnable.
        </p>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une
          réclamation à l’autorité de protection des données personnelles compétente au Bénin.
        </p>
      </LegalSection>

      <LegalSection id="securite" number="07" title="Sécurité">
        <p>
          Le site est diffusé en HTTPS. L’accès aux demandes est isolé par des règles de sécurité
          au niveau des lignes de la base de données : seuls les comptes administrateurs
          autorisés peuvent les lire et mettre à jour leur statut. L’inscription publique est
          désactivée et la clé serveur permettant l’enregistrement des demandes n’est jamais
          exposée dans le navigateur.
        </p>
      </LegalSection>

      <LegalSection id="transferts" number="08" title="Hébergement hors du Bénin">
        <p>
          Les prestataires techniques mentionnés ci-dessus peuvent héberger ou traiter des
          données en dehors du Bénin. Leur sélection repose sur leurs engagements contractuels en
          matière de sécurité et de confidentialité.
        </p>
      </LegalSection>

      <LegalSection id="mineurs" number="09" title="Mineurs">
        <p>
          Le site et l’assistant ne s’adressent pas aux mineurs. Si des informations concernant un
          mineur étaient transmises, elles seraient supprimées sur demande ou dès que cette
          situation est portée à la connaissance d’AHOTON SERVICES.
        </p>
      </LegalSection>

      <LegalSection id="evolution" number="10" title="Évolution de cette politique">
        <p>
          Cette politique peut être mise à jour pour refléter un changement de service ou de
          réglementation. La date de dernière mise à jour figure en haut de cette page. En cas
          de modification substantielle, l’information sera portée sur le site.
        </p>
      </LegalSection>
    </LegalPage>
  )
}
