import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import {
  CONTACT_EMAIL,
  FAQ_ITEMS,
  LEGAL,
  LEGAL_LAST_UPDATED,
  METHOD_STEPS,
  NAV_SECTIONS,
  PHONE_DISPLAY,
  PHONE_TEL,
  POLES,
  RCCM_ACTIVITIES,
  SERVICE_OPTIONS,
  SITE_URL_FALLBACK,
  WHATSAPP_NUMBER,
  WHATSAPP_URL,
  findPole,
  getSiteUrl,
} from './site'

const SRC_DIR = resolve(process.cwd(), 'src')

function readSourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true }).flatMap((entry) => {
    if (!entry.isFile()) return []
    if (!/\.(ts|tsx)$/.test(entry.name)) return []
    if (entry.name.endsWith('.test.ts') || entry.name.endsWith('.test.tsx')) return []
    if (entry.name === 'routeTree.gen.ts') return []
    return [readFileSync(join(entry.parentPath, entry.name), 'utf8')]
  })
}

describe('identité et coordonnées', () => {
  it('expose les coordonnées publiques exactes', () => {
    expect(PHONE_DISPLAY).toBe('+229 01 53 53 20 05')
    expect(PHONE_TEL).toBe('+2290153532005')
    expect(WHATSAPP_NUMBER).toBe('2290153532005')
    expect(WHATSAPP_URL).toBe('https://wa.me/2290153532005')
    expect(CONTACT_EMAIL).toBe('agbessioscar@gmail.com')
    expect(LEGAL_LAST_UPDATED).toBe('21 décembre 2026')
  })

  it('reprend les mentions légales publiables sans donnée personnelle interdite', () => {
    expect(LEGAL).toMatchObject({
      name: 'AHOTON SERVICES',
      form: 'Entreprise individuelle',
      operationMode: 'Exploitation directe',
      rccm: 'COTONOU N° RB/ABC/23 A 100205',
      registry: 'Greffe du Tribunal de Commerce de Cotonou',
      registeredOn: '29/12/2023',
      manager: 'Oscar AGBESSI',
      addressShort: 'Gbodjè, Abomey-Calavi, Bénin',
    })
    expect(LEGAL.addressFull).toContain('Maison KOHOVI KOHOVI SEGO')
    expect(LEGAL.addressFull).toContain('Gbodjè, Abomey-Calavi, Bénin')
    expect(JSON.stringify(LEGAL)).not.toMatch(/naissance|nationalité|domicile/i)
  })
})

describe('contenu du site', () => {
  it('liste les vingt activités déclarées au RCCM', () => {
    expect(RCCM_ACTIVITIES).toHaveLength(20)
    expect(new Set(RCCM_ACTIVITIES).size).toBe(20)
    expect(RCCM_ACTIVITIES).toContain('froid et climatisation')
    expect(RCCM_ACTIVITIES).toContain('livraison de colis et courriers')
  })

  it('regroupe exactement six pôles aux identifiants uniques', () => {
    expect(POLES).toHaveLength(6)
    expect(new Set(POLES.map((pole) => pole.id)).size).toBe(6)
    expect(POLES.map((pole) => pole.index)).toEqual(['01', '02', '03', '04', '05', '06'])
    for (const pole of POLES) {
      expect(pole.activities.length).toBeGreaterThanOrEqual(3)
      expect(pole.imageAlt.length).toBeGreaterThan(30)
      expect(pole.image).toMatch(/^\/photos\/pole-[a-z]+\.jpg$/)
    }
  })

  it('propose les six pôles et l’option d’indécision dans l’assistant', () => {
    expect(SERVICE_OPTIONS).toHaveLength(7)
    expect(SERVICE_OPTIONS.at(-1)).toEqual({
      id: 'je_ne_sais_pas',
      label: 'Je ne sais pas encore',
    })
  })

  it('fournit la navigation, la méthode en quatre temps et la FAQ', () => {
    expect(NAV_SECTIONS.map((section) => section.id)).toEqual([
      'poles',
      'methode',
      'apropos',
      'faq',
      'contact',
    ])
    expect(METHOD_STEPS).toHaveLength(4)
    expect(FAQ_ITEMS).toHaveLength(7)
    for (const item of FAQ_ITEMS) {
      expect(item.question.length).toBeGreaterThan(10)
      expect(item.answer.length).toBeGreaterThan(40)
    }
  })

  it('retrouve un pôle par identifiant', () => {
    expect(findPole('btp')?.name).toBe('BTP & immobilier')
    expect(findPole('inconnu')).toBeUndefined()
  })
})

describe('getSiteUrl', () => {
  it('retombe sur l’URL de repli et retire les slashs finaux', () => {
    vi.stubEnv('VITE_SITE_URL', '')
    try {
      expect(getSiteUrl()).toBe(SITE_URL_FALLBACK)
      vi.stubEnv('VITE_SITE_URL', 'https://mon-domaine.test///')
      expect(getSiteUrl()).toBe('https://mon-domaine.test')
    } finally {
      vi.unstubAllEnvs()
    }
  })
})

describe('garde-fous éditoriaux', () => {
  it('ne publie aucune affirmation interdite dans les sources', () => {
    const source = readSourceFiles(SRC_DIR).join('\n')
    const forbidden = [
      /date de naissance/i,
      /nationalité/i,
      /24\s*\/\s*7/,
      /devis gratuit/i,
      /assurance automobile/i,
      /assurance santé/i,
      /satisfait ou remboursé/i,
      /meilleur prix/i,
      /n°\s*1\b/i,
    ]
    for (const pattern of forbidden) expect(source).not.toMatch(pattern)
  })
})
