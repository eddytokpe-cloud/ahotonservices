import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'
import '@fontsource-variable/fraunces/index.css'
import '@fontsource-variable/fraunces/wght-italic.css'
import '@fontsource-variable/instrument-sans/index.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import appCss from '../styles.css?url'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'light' },
      { name: 'theme-color', content: '#fbf8f2' },
      { name: 'application-name', content: 'AHOTON SERVICES' },
      { name: 'google-site-verification', content: 'vog8BqYU8tOnRgJdE1OL_Evh1PrVxm0cv9oim7S9vto' },
      {
        title: 'AHOTON SERVICES — Six pôles de services à Abomey-Calavi',
      },
      {
        name: 'description',
        content:
          'Six pôles à Gbodjè, Abomey-Calavi : rénovation, froid, BTP, transport, santé, services. Décrivez votre besoin, recevez un message prêt pour WhatsApp.',
      },
    ],
    links: [
      { rel: 'icon', href: '/favicon.png', type: 'image/png' },
      { rel: 'apple-touch-icon', href: '/favicon.png' },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-dvh bg-ivory font-sans text-ink antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-paper px-5 py-16 text-center">
      <span className="logo-plaque h-12">
        <img src="/ahoton-logo.webp" alt="AHOTON SERVICES" />
      </span>
      <p className="type-kicker mt-8 text-orange-deep">Erreur 404</p>
      <h1 className="display mt-3 max-w-2xl text-[clamp(2.5rem,7vw,4.5rem)] text-ink">
        Cette page est <em className="text-navy">introuvable.</em>
      </h1>
      <p className="mt-4 max-w-md text-[1.0625rem] leading-relaxed text-ink/70">
        La page demandée n’existe pas ou a été déplacée. Revenez à l’accueil pour poursuivre votre
        visite.
      </p>
      <Link to="/" className={cn(buttonVariants({ size: 'lg' }), 'mt-7 rounded-full px-7')}>
        Retour à l’accueil
      </Link>
    </div>
  )
}
