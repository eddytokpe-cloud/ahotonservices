import { describe, expect, it } from 'vitest'
import { absoluteUrl, buildHead, buildHomeJsonLd, serializeJsonLd } from './seo'
import { FAQ_ITEMS, POLES, SITE_URL_FALLBACK, getSiteUrl } from './site'

const SITE = 'https://exemple.test'

describe('absoluteUrl', () => {
  it('joint proprement le domaine et le chemin', () => {
    expect(absoluteUrl('/', SITE)).toBe('https://exemple.test/')
    expect(absoluteUrl('/mentions-legales', SITE)).toBe('https://exemple.test/mentions-legales')
    expect(absoluteUrl('og-image.png', SITE)).toBe('https://exemple.test/og-image.png')
  })
})

describe('buildHead', () => {
  it('génère titre, description, canonique, Open Graph et Twitter', () => {
    const head = buildHead({
      title: 'Titre de test',
      description: 'Description de test.',
      path: '/confidentialite',
      siteUrl: SITE,
    })

    expect(head.meta).toContainEqual({ title: 'Titre de test' })
    expect(head.meta).toContainEqual({ name: 'description', content: 'Description de test.' })
    expect(head.meta).toContainEqual({ name: 'robots', content: 'index, follow' })
    expect(head.meta).toContainEqual({
      property: 'og:url',
      content: 'https://exemple.test/confidentialite',
    })
    expect(head.meta).toContainEqual({
      property: 'og:image',
      content: 'https://exemple.test/og-image.png',
    })
    expect(head.meta).toContainEqual({ property: 'og:image:width', content: '1200' })
    expect(head.meta).toContainEqual({ property: 'og:image:height', content: '630' })
    expect(head.meta).toContainEqual({ name: 'twitter:card', content: 'summary_large_image' })
    expect(head.links).toEqual([
      { rel: 'canonical', href: 'https://exemple.test/confidentialite' },
    ])
  })

  it('retire la canonique et bloque l’indexation en mode noindex', () => {
    const head = buildHead({
      title: 'Administration',
      description: 'Espace réservé.',
      path: '/admin',
      noindex: true,
      siteUrl: SITE,
    })
    expect(head.links).toEqual([])
    expect(head.meta).toContainEqual({ name: 'robots', content: 'noindex, nofollow' })
  })

  it('utilise l’URL de repli si VITE_SITE_URL est absente', () => {
    expect(getSiteUrl()).toBe(SITE_URL_FALLBACK)
    const head = buildHead({
      title: 'Accueil',
      description: 'Description.',
      path: '/',
    })
    const ogUrl = head.meta.find((item) => item.property === 'og:url')
    expect(ogUrl?.content).toBe(`${SITE_URL_FALLBACK}/`)
  })
})

describe('serializeJsonLd', () => {
  it('échappe les chevrons pour ne pas fermer la balise script', () => {
    const json = serializeJsonLd({ name: '</script><script>alert(1)</script>' })
    expect(json).not.toContain('<')
    expect(json).not.toContain('</script>')
    expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' })
  })
})

describe('buildHomeJsonLd', () => {
  const data = buildHomeJsonLd(SITE)
  const graph = data['@graph'] as Array<Record<string, unknown>>
  const byType = (type: string) => graph.find((node) => node['@type'] === type)

  it('décrit le site, l’entreprise locale et la FAQ', () => {
    expect(data['@context']).toBe('https://schema.org')
    expect(graph).toHaveLength(3)
    expect(byType('WebSite')).toMatchObject({ url: 'https://exemple.test/', inLanguage: 'fr' })
    expect(byType('FAQPage')).toBeDefined()
    expect(byType('LocalBusiness')).toMatchObject({
      name: 'AHOTON SERVICES',
      telephone: '+2290153532005',
      email: 'agbessioscar@gmail.com',
      url: 'https://exemple.test/',
      image: 'https://exemple.test/og-image.png',
    })
  })

  it('décrit les six pôles et les sept questions sans prix ni avis inventés', () => {
    const business = byType('LocalBusiness') as {
      makesOffer: Array<{ itemOffered: { name: string } }>
      address: Record<string, string>
    }
    expect(business.makesOffer).toHaveLength(POLES.length)
    expect(business.makesOffer.map((offer) => offer.itemOffered.name)).toEqual(
      POLES.map((pole) => pole.name),
    )
    expect(business.address.addressLocality).toBe('Abomey-Calavi')
    expect(business.address.addressCountry).toBe('BJ')
    expect(business.address.addressRegion).toBe('Atlantique')

    const faq = byType('FAQPage') as { mainEntity: unknown[] }
    expect(faq.mainEntity).toHaveLength(FAQ_ITEMS.length)

    const serialized = JSON.stringify(data)
    expect(serialized).not.toMatch(/aggregateRating|review|priceCurrency|"price"|ratingValue/i)
  })
})
