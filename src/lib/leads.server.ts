import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import {
  buildLeadInsert,
  publicLeadSchema,
  type LeadInsert,
  type LeadSubmission,
} from './leads'

export const MIN_FILL_TIME_MS = 1200
export const RATE_LIMIT_MAX = 6
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000

type RateBucket = { count: number; resetAt: number }

const globalStore = globalThis as unknown as {
  __ahotonLeadRateBuckets?: Map<string, RateBucket>
}

const buckets: Map<string, RateBucket> =
  globalStore.__ahotonLeadRateBuckets ?? new Map()
globalStore.__ahotonLeadRateBuckets = buckets

export type LeadProcessReason =
  | 'stored'
  | 'honeypot'
  | 'too_fast'
  | 'rate_limited'
  | 'not_configured'
  | 'db_error'

export type LeadProcessResult = { stored: boolean; reason: LeadProcessReason }

export type ScreenVerdict = 'ok' | 'honeypot' | 'too_fast' | 'rate_limited'

/**
 * Filtre anti-spam simple et sans état externe :
 * - champ piège rempli => rejet silencieux ;
 * - formulaire envoyé moins de 1200 ms après ouverture => rejet silencieux ;
 * - plus de 6 envois par clé (IP) sur 10 minutes => rejet silencieux.
 * La limite mémoire est propre à chaque instance serveur et se réinitialise
 * au redémarrage ou au froid serverless. Documentée dans le README.
 */
export function checkMemoryRateLimit(
  key: string,
  now: number = Date.now(),
  max: number = RATE_LIMIT_MAX,
  windowMs: number = RATE_LIMIT_WINDOW_MS,
): boolean {
  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey)
    }
  }

  const current = buckets.get(key)
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (current.count >= max) return false
  current.count += 1
  return true
}

export function screenSubmission(
  submission: LeadSubmission,
  rateKey: string,
  now: number = Date.now(),
): ScreenVerdict {
  if (submission.website && submission.website.trim().length > 0) {
    return 'honeypot'
  }

  if (submission.startedAt !== undefined) {
    const elapsed = now - submission.startedAt
    // Un horodatage dans le futur (petit décalage d'horloge) est toléré.
    if (elapsed >= 0 && elapsed < MIN_FILL_TIME_MS) return 'too_fast'
  }

  if (!checkMemoryRateLimit(rateKey, now)) return 'rate_limited'
  return 'ok'
}

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !serviceRoleKey) return null

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}

async function insertLeadRow(insert: LeadInsert): Promise<LeadProcessResult> {
  const client = getSupabaseAdmin()
  if (!client) return { stored: false, reason: 'not_configured' }

  try {
    const { error } = await client.from('leads').insert(insert)
    if (error) {
      console.error('[leads] insertion Supabase impossible:', error.code ?? 'erreur')
      return { stored: false, reason: 'db_error' }
    }
    return { stored: true, reason: 'stored' }
  } catch {
    console.error('[leads] insertion Supabase interrompue')
    return { stored: false, reason: 'db_error' }
  }
}

/**
 * Enregistre une demande si elle passe les filtres anti-spam et si Supabase
 * est configuré. Ne lève jamais : l'ouverture de WhatsApp n'est jamais bloquée.
 */
export async function processLeadSubmission(
  submission: LeadSubmission,
  rateKey: string,
  pageUrl: string | null,
  now: number = Date.now(),
  insert: (row: LeadInsert) => Promise<LeadProcessResult> = insertLeadRow,
): Promise<LeadProcessResult> {
  const verdict = screenSubmission(submission, rateKey, now)
  if (verdict !== 'ok') return { stored: false, reason: verdict }

  try {
    const lead = publicLeadSchema.parse(submission.lead)
    const row = buildLeadInsert(lead, pageUrl, new Date(now))
    return await insert(row)
  } catch {
    return { stored: false, reason: 'db_error' }
  }
}
