import {
  CONTACT_EMAIL,
  FAQ_ITEMS,
  LEGAL,
  PHONE_TEL,
  POLES,
  SITE_NAME,
  SITE_TAGLINE,
  getSiteUrl,
} from './site'

export type HeadMeta = {
  title?: string
  name?: string
  property?: string
  content?: string
  charSet?: string
}

export type HeadLink = {
  rel: string
  href: string
  type?: string
  sizes?: string
}

export type PageHead = {
  meta: HeadMeta[]
  links: HeadLink[]
}

type BuildHeadOptions = {
  title: string
  description: string
  path: string
  /** Image sociale relative à la racine du site. */
  image?: string
  noindex?: boolean
  siteUrl?: string
}

export function absoluteUrl(path: string, siteUrl: string = getSiteUrl()): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  return `${siteUrl}${clean === '/' ? '/' : clean}`
}

/**
 * Balises <head> d'une page publique : titre, description, canonique et
 * Open Graph / Twitter. Le domaine vient de VITE_SITE_URL (ou du repli).
 */
export function buildHead({
  title,
  description,
  path,
  image = '/og-image.png',
  noindex = false,
  siteUrl = getSiteUrl(),
}: BuildHeadOptions): PageHead {
  const url = absoluteUrl(path, siteUrl)
  const imageUrl = absoluteUrl(image, siteUrl)
  const imageAlt = `${SITE_NAME} — ${SITE_TAGLINE}`

  const meta: HeadMeta[] = [
    { title },
    { name: 'description', content: description },
    { name: 'robots', content: noindex ? 'noindex, nofollow' : 'index, follow' },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: 'fr_FR' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: imageUrl },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: imageAlt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: imageUrl },
    { name: 'twitter:image:alt', content: imageAlt },
  ]

  const links: HeadLink[] = noindex ? [] : [{ rel: 'canonical', href: url }]
  return { meta, links }
}

/** Sérialise un JSON-LD sans risque de fermer la balise <script>. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

/**
 * Données structurées de l'accueil : entreprise locale, site et FAQ.
 * Aucun avis, aucune note, aucun prix ne sont inventés.
 */
export function buildHomeJsonLd(siteUrl: string = getSiteUrl()) {
  const home = `${siteUrl}/`
  const ogImage = `${siteUrl}/og-image.png`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${home}#site`,
        url: home,
        name: SITE_NAME,
        inLanguage: 'fr',
        description:
          'AHOTON SERVICES, entreprise individuelle à Gbodjè, Abomey-Calavi (Bénin) : entretien et nettoyage, recrutement et formation du personnel en entreprise et à domicile, plus froid, BTP, transport et santé. Assistant guidé en cinq questions, message prêt pour WhatsApp.',
      },
      {
        '@type': 'LocalBusiness',
        '@id': `${home}#entreprise`,
        name: SITE_NAME,
        url: home,
        image: ogImage,
        logo: `${siteUrl}/ahoton-logo.webp`,
        description:
          'Entretien et nettoyage, recrutement et formation du personnel en entreprise et à domicile, rénovation, froid et climatisation, BTP et immobilier, transport et logistique, santé et bureautique, services et accompagnement à Abomey-Calavi, Bénin.',
        telephone: PHONE_TEL,
        email: CONTACT_EMAIL,
        identifier: LEGAL.rccm,
        address: {
          '@type': 'PostalAddress',
          streetAddress: LEGAL.addressFull,
          addressLocality: 'Abomey-Calavi',
          addressRegion: 'Atlantique',
          addressCountry: 'BJ',
        },
        areaServed: {
          '@type': 'Country',
          name: 'Bénin',
        },
        makesOffer: POLES.map((pole) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: pole.name,
            description: pole.tagline,
          },
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${home}#faq`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  }
}
