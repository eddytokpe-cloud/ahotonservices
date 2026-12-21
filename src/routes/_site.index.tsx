import { createFileRoute } from '@tanstack/react-router'
import { HomePage } from '@/components/site/HomePage'
import { buildHead } from '@/lib/seo'

export const Route = createFileRoute('/_site/')({
  head: () =>
    buildHead({
      title: 'AHOTON SERVICES — Six pôles de services à Abomey-Calavi',
      description:
        'Rénovation, froid, BTP, transport, santé, services : six pôles à Gbodjè, Abomey-Calavi. Décrivez votre besoin, recevez un message prêt pour WhatsApp.',
      path: '/',
    }),
  component: HomePage,
})
