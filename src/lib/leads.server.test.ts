import { randomUUID } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import { leadSubmissionSchema, type LeadInsert } from './leads'
import {
  MIN_FILL_TIME_MS,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MS,
  checkMemoryRateLimit,
  processLeadSubmission,
  screenSubmission,
} from './leads.server'

const NOW = 1_800_000_000_000
const key = () => `test-${randomUUID()}`

const validSubmission = leadSubmissionSchema.parse({
  lead: {
    serviceId: 'froid',
    description: 'Installer une climatisation dans deux chambres.',
    location: 'Cotonou',
    deadline: 'urgent_48h',
    firstName: 'Awa',
    phone: '00 229 01 53 53 20 05',
    consent: true,
  },
  startedAt: NOW - MIN_FILL_TIME_MS - 100,
})

describe('checkMemoryRateLimit', () => {
  it('autorise RATE_LIMIT_MAX envois puis refuse dans la même fenêtre', () => {
    const k = key()
    for (let index = 0; index < RATE_LIMIT_MAX; index += 1) {
      expect(checkMemoryRateLimit(k, NOW)).toBe(true)
    }
    expect(checkMemoryRateLimit(k, NOW + 1)).toBe(false)
  })

  it('réouvre la fenêtre une fois expirée', () => {
    const k = key()
    for (let index = 0; index < RATE_LIMIT_MAX; index += 1) {
      checkMemoryRateLimit(k, NOW)
    }
    expect(checkMemoryRateLimit(k, NOW + RATE_LIMIT_WINDOW_MS)).toBe(true)
    expect(checkMemoryRateLimit(k, NOW + RATE_LIMIT_WINDOW_MS + 1)).toBe(true)
  })

  it('isole les compteurs par clé', () => {
    const first = key()
    const second = key()
    for (let index = 0; index < RATE_LIMIT_MAX; index += 1) checkMemoryRateLimit(first, NOW)
    expect(checkMemoryRateLimit(first, NOW)).toBe(false)
    expect(checkMemoryRateLimit(second, NOW)).toBe(true)
  })
})

describe('screenSubmission', () => {
  it('laisse passer une demande normale', () => {
    expect(screenSubmission(validSubmission, key(), NOW)).toBe('ok')
  })

  it('rejette silencieusement le champ piège rempli', () => {
    const submission = leadSubmissionSchema.parse({
      lead: validSubmission.lead,
      website: 'https://spam.example',
      startedAt: NOW - 5000,
    })
    expect(screenSubmission(submission, key(), NOW)).toBe('honeypot')
  })

  it('ignore un champ piège vide ou composé d’espaces', () => {
    const submission = leadSubmissionSchema.parse({
      lead: validSubmission.lead,
      website: '   ',
      startedAt: NOW - 5000,
    })
    expect(screenSubmission(submission, key(), NOW)).toBe('ok')
  })

  it('rejette un formulaire envoyé trop vite', () => {
    const submission = leadSubmissionSchema.parse({
      lead: validSubmission.lead,
      startedAt: NOW - (MIN_FILL_TIME_MS - 1),
    })
    expect(screenSubmission(submission, key(), NOW)).toBe('too_fast')
  })

  it('tolère une horloge légèrement en avance', () => {
    const submission = leadSubmissionSchema.parse({
      lead: validSubmission.lead,
      startedAt: NOW + 2000,
    })
    expect(screenSubmission(submission, key(), NOW)).toBe('ok')
  })

  it('retourne rate_limited sans appeler l’insertion', async () => {
    const k = key()
    for (let index = 0; index < RATE_LIMIT_MAX; index += 1) {
      checkMemoryRateLimit(k, NOW)
    }
    const insert = vi.fn()
    const result = await processLeadSubmission(validSubmission, k, null, NOW, insert)
    expect(result).toEqual({ stored: false, reason: 'rate_limited' })
    expect(insert).not.toHaveBeenCalled()
  })
})

describe('processLeadSubmission', () => {
  it('appelle l’insertion avec des données imposées par le serveur', async () => {
    const received: LeadInsert[] = []
    const insert = vi.fn(async (row: LeadInsert) => {
      received.push(row)
      return { stored: true as const, reason: 'stored' as const }
    })

    const result = await processLeadSubmission(
      validSubmission,
      key(),
      'https://ahoton-services.vercel.app/?utm=whatsapp',
      NOW,
      insert,
    )

    expect(result).toEqual({ stored: true, reason: 'stored' })
    expect(insert).toHaveBeenCalledTimes(1)
    expect(received[0]).toEqual({
      first_name: 'Awa',
      phone: '+2290153532005',
      service_id: 'froid',
      service_label: 'Froid & climatisation',
      description: 'Installer une climatisation dans deux chambres.',
      location: 'Cotonou',
      deadline: 'urgent_48h',
      status: 'nouveau',
      source: 'site',
      consent: true,
      consent_at: new Date(NOW).toISOString(),
      page_url: 'https://ahoton-services.vercel.app/?utm=whatsapp',
    })
  })

  it('n’appelle pas l’insertion si le honeypot est rempli', async () => {
    const insert = vi.fn()
    const submission = leadSubmissionSchema.parse({
      lead: validSubmission.lead,
      website: 'spam',
      startedAt: NOW - 5000,
    })
    const result = await processLeadSubmission(submission, key(), null, NOW, insert)
    expect(result).toEqual({ stored: false, reason: 'honeypot' })
    expect(insert).not.toHaveBeenCalled()
  })

  it('propage proprement une erreur d’insertion sans lever', async () => {
    const insert = vi.fn(async () => ({ stored: false as const, reason: 'db_error' as const }))
    const result = await processLeadSubmission(validSubmission, key(), null, NOW, insert)
    expect(result).toEqual({ stored: false, reason: 'db_error' })
  })

  it('ne lève jamais si l’insertion échoue ou si les données sont corrompues', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const throwingInsert = vi.fn(async () => {
      throw new Error('panne réseau')
    })
    await expect(
      processLeadSubmission(validSubmission, key(), null, NOW, throwingInsert),
    ).resolves.toEqual({ stored: false, reason: 'db_error' })
    consoleError.mockRestore()

    const broken = {
      ...validSubmission,
      lead: { ...validSubmission.lead, consent: false },
    } as unknown as typeof validSubmission
    const insert = vi.fn()
    await expect(processLeadSubmission(broken, key(), null, NOW, insert)).resolves.toEqual({
      stored: false,
      reason: 'db_error',
    })
    expect(insert).not.toHaveBeenCalled()
  })

  it('signale not_configured quand Supabase n’est pas configuré', async () => {
    vi.stubEnv('SUPABASE_URL', '')
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '')
    try {
      const result = await processLeadSubmission(validSubmission, key(), null, NOW)
      expect(result).toEqual({ stored: false, reason: 'not_configured' })
    } finally {
      vi.unstubAllEnvs()
    }
  })
})
