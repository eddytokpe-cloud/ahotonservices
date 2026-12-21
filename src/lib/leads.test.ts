import { describe, expect, it } from 'vitest'
import {
  LEAD_STATUSES,
  buildLeadInsert,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  isLeadStatus,
  leadSubmissionSchema,
  normalizePhone,
  publicLeadSchema,
  resolveLocation,
} from './leads'
import { WHATSAPP_NUMBER } from './site'

const validLead = {
  serviceId: 'renovation',
  description: 'Rénover un canapé trois places.',
  location: 'Abomey-Calavi',
  deadline: 'sous_2_semaines',
  firstName: 'Oscar',
  phone: '+229 01 53 53 20 05',
  consent: true,
} as const

describe('normalizePhone', () => {
  it('retire espaces, points, tirets et parenthèses', () => {
    expect(normalizePhone('+229 01 53-53.20 05')).toBe('+2290153532005')
    expect(normalizePhone('(229) 01\u00a053\u202f53')).toBe('229015353')
  })

  it('convertit le préfixe 00 en +', () => {
    expect(normalizePhone('00229 01 53 53 20 05')).toBe('+2290153532005')
  })
})

describe('publicLeadSchema', () => {
  it('accepte une demande complète, nettoie les espaces et normalise le téléphone', () => {
    const parsed = publicLeadSchema.parse({
      ...validLead,
      description: '  Rénover un canapé trois places.  ',
      location: '  Cotonou  ',
      firstName: '  Oscar  ',
    })
    expect(parsed.description).toBe('Rénover un canapé trois places.')
    expect(parsed.location).toBe('Cotonou')
    expect(parsed.firstName).toBe('Oscar')
    expect(parsed.phone).toBe('+2290153532005')
  })

  it('refuse les champs supplémentaires comme status, source ou admin', () => {
    expect(() =>
      publicLeadSchema.parse({ ...validLead, status: 'qualifie', source: 'admin' }),
    ).toThrow()
  })

  it('refuse un service, un délai ou un consentement invalides', () => {
    expect(() => publicLeadSchema.parse({ ...validLead, serviceId: 'plomberie' })).toThrow()
    expect(() => publicLeadSchema.parse({ ...validLead, deadline: 'demain' })).toThrow()
    expect(() => publicLeadSchema.parse({ ...validLead, consent: false })).toThrow()
  })

  it('refuse un téléphone non international ou trop court', () => {
    expect(() => publicLeadSchema.parse({ ...validLead, phone: '0153532005' })).toThrow()
    expect(() => publicLeadSchema.parse({ ...validLead, phone: '+22901' })).toThrow()
    expect(() => publicLeadSchema.parse({ ...validLead, phone: '+229 01 abc' })).toThrow()
  })

  it('impose des longueurs minimales et maximales', () => {
    expect(() => publicLeadSchema.parse({ ...validLead, description: 'ok' })).toThrow()
    expect(() => publicLeadSchema.parse({ ...validLead, description: 'x'.repeat(601) })).toThrow()
    expect(() => publicLeadSchema.parse({ ...validLead, firstName: 'A' })).toThrow()
    expect(() => publicLeadSchema.parse({ ...validLead, location: 'A' })).toThrow()
  })
})

describe('leadSubmissionSchema', () => {
  it('accepte les métadonnées anti-spam optionnelles', () => {
    const parsed = leadSubmissionSchema.parse({
      lead: validLead,
      website: '',
      startedAt: 1700000000000,
    })
    expect(parsed.lead.serviceId).toBe('renovation')
    expect(parsed.startedAt).toBe(1700000000000)
  })

  it('refuse une clé racine inattendue', () => {
    expect(() =>
      leadSubmissionSchema.parse({ lead: validLead, status: 'nouveau' }),
    ).toThrow()
  })
})

describe('resolveLocation', () => {
  it('utilise la ville choisie ou le texte libre nettoyé', () => {
    expect(resolveLocation('Abomey-Calavi', 'ignoré')).toBe('Abomey-Calavi')
    expect(resolveLocation('Cotonou', 'ignoré')).toBe('Cotonou')
    expect(resolveLocation('Autre', '  Porto-Novo  ')).toBe('Porto-Novo')
  })
})

describe('message WhatsApp', () => {
  it('reprend chaque réponse avec les libellés lisibles', () => {
    const lead = publicLeadSchema.parse(validLead)
    const message = buildWhatsAppMessage(lead)
    expect(message).toContain('Bonjour AHOTON SERVICES')
    expect(message).toContain('Service : Rénovation & entretien')
    expect(message).toContain('Besoin : Rénover un canapé trois places.')
    expect(message).toContain('Lieu : Abomey-Calavi')
    expect(message).toContain('Délai : Sous 2 semaines')
    expect(message).toContain('Prénom : Oscar')
    expect(message).toContain('Téléphone : +2290153532005')
    expect(message).toContain("J'accepte d'être recontacté(e).")
  })

  it('produit un lien wa.me encodé vers le numéro de l’entreprise', () => {
    const lead = publicLeadSchema.parse(validLead)
    const url = new URL(buildWhatsAppUrl(lead))
    expect(url.origin).toBe('https://wa.me')
    expect(url.pathname).toBe(`/${WHATSAPP_NUMBER}`)
    expect(url.searchParams.get('text')).toBe(buildWhatsAppMessage(lead))
  })
})

describe('buildLeadInsert', () => {
  it('impose les valeurs serveur et borne l’URL de page', () => {
    const lead = publicLeadSchema.parse(validLead)
    const now = new Date('2026-12-21T10:00:00.000Z')
    const row = buildLeadInsert(lead, `https://exemple.test/${'a'.repeat(600)}`, now)

    expect(row).toEqual({
      first_name: 'Oscar',
      phone: '+2290153532005',
      service_id: 'renovation',
      service_label: 'Rénovation & entretien',
      description: 'Rénover un canapé trois places.',
      location: 'Abomey-Calavi',
      deadline: 'sous_2_semaines',
      status: 'nouveau',
      source: 'site',
      consent: true,
      consent_at: '2026-12-21T10:00:00.000Z',
      page_url: `https://exemple.test/${'a'.repeat(479)}`,
    })
    expect(row.page_url).toHaveLength(500)
  })

  it('accepte une URL absente', () => {
    const lead = publicLeadSchema.parse(validLead)
    expect(buildLeadInsert(lead, null).page_url).toBeNull()
  })
})

describe('isLeadStatus', () => {
  it('reconnaît uniquement les quatre statuts connus', () => {
    for (const status of LEAD_STATUSES) expect(isLeadStatus(status)).toBe(true)
    expect(isLeadStatus('archive')).toBe(false)
    expect(isLeadStatus(null)).toBe(false)
    expect(isLeadStatus(42)).toBe(false)
  })
})
