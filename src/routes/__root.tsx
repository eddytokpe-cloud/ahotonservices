import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'
import '@fontsource/anton/latin-400.css'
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
      { name: 'theme-color', content: '#fbf9f5' },
      { name: 'application-name', content: 'AHOTON SERVICES' },
      {
        title: 'AHOTON SERVICES — Six pôles, un seul fil à Gbodjè, Abomey-Calavi',
      },
      {
        name: 'description',
        content:
          'Six pôles à Gbodjè, Abomey-Calavi : rénovation, froid, BTP, transport, santé, services. Cinq questions, un message prêt pour WhatsApp.',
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
    <div className="flex min-h-dvh flex-col items-center justify-center bg-blueprint px-5 py-16 text-center">
      <span className="logo-plaque h-12">
        <img src="/ahoton-logo.webp" alt="AHOTON SERVICES" />
      </span>
      <p className="type-kicker mt-8 text-ink/65">Erreur 404</p>
      <h1 className="display mt-3 max-w-2xl text-[clamp(2.7rem,7.5vw,5rem)] leading-[0.95] text-ink">
        Ce fil ne mène nulle part.
      </h1>
      <p className="mt-4 max-w-md text-[1.0125rem] leading-relaxed text-ink/75">
        La page demandée n’existe pas ou a été déplacée. Revenez à l’accueil pour reprendre le
        fil.
      </p>
      <Link to="/" className={cn(buttonVariants({ size: 'lg' }), 'mt-7')}>
        Retour à l’accueil
      </Link>
    </div>
  )
}
