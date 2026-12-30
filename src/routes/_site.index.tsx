import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '@/components/site/HomePage'
import { buildHead } from '@/lib/seo'

export const Route = createFileRoute('/_site/')({
  head: () =>
    buildHead({
      title:
        'AHOTON SERVICES — Entretien, nettoyage, recrutement et formation à Abomey-Calavi',
      description:
        'Entretien et nettoyage, recrutement et formation du personnel à domicile et en entreprise, plus 4 autres pôles (froid, BTP, transport, santé) à Gbodjè, Abomey-Calavi, Bénin. Décrivez votre besoin, recevez un message prêt pour WhatsApp.',
      path: '/',
    }),
  component: HomePage,
})
