import type { SupabaseClient } from '@supabase/supabase-js'
import {
  DEADLINE_LABELS,
  LEAD_STATUSES,
  SERVICE_IDS,
  SERVICE_LABELS,
  STATUS_LABELS,
  isLeadStatus,
  type DeadlineId,
  type LeadStatus,
  type ServiceId,
} from './leads'

export type LeadRow = {
  id: string
  created_at: string
  updated_at: string
  first_name: string
  phone: string
  service_id: ServiceId
  service_label: string
  description: string
  location: string
  deadline: DeadlineId
  status: LeadStatus
  source: string
  consent: boolean
  consent_at: string
  page_url: string | null
}

export type LeadFilters = {
  status: LeadStatus | 'tous'
  service: ServiceId | 'tous'
}

export const DEFAULT_LEAD_FILTERS: LeadFilters = { status: 'tous', service: 'tous' }

export const LEAD_SELECT_COLUMNS =
  'id, created_at, updated_at, first_name, phone, service_id, service_label, description, location, deadline, status, source, consent, consent_at, page_url'

export const STATUS_FILTER_OPTIONS: readonly { value: LeadStatus | 'tous'; label: string }[] = [
  { value: 'tous', label: 'Tous les statuts' },
  ...LEAD_STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
]

export const SERVICE_FILTER_OPTIONS: readonly { value: ServiceId | 'tous'; label: string }[] = [
  { value: 'tous', label: 'Tous les pôles' },
  ...SERVICE_IDS.map((id) => ({ value: id, label: SERVICE_LABELS[id] })),
]

const ERROR_ACCESS = 'Impossible de vérifier vos droits d’accès.'
const ERROR_LIST = 'Impossible de charger les demandes.'
const ERROR_UPDATE = 'Impossible de mettre à jour le statut.'

export type AdminCheckResult = { ok: boolean; error?: string }
export type LeadListResult = { rows: LeadRow[]; error?: string }
export type LeadUpdateResult = { row: LeadRow | null; error?: string }

export type AdminApi = {
  isAdmin: (userId: string) => Promise<AdminCheckResult>
  listLeads: (filters: LeadFilters, limit?: number) => Promise<LeadListResult>
  updateStatus: (id: string, status: LeadStatus) => Promise<LeadUpdateResult>
}

/**
 * Accès aux données de l'administration. Toutes les requêtes passent par la
 * session du navigateur (clé anon) et sont donc filtrées par les policies RLS
 * de `public.leads` et `public.admin_users`. Aucune clé service_role ici.
 */
export function createAdminApi(client: SupabaseClient): AdminApi {
  return {
    async isAdmin(userId) {
      try {
        const { data, error } = await client
          .from('admin_users')
          .select('user_id')
          .eq('user_id', userId)
          .maybeSingle()
        if (error) {
          console.error('[admin] vérification administrateur impossible:', error.code ?? 'erreur')
          return { ok: false, error: ERROR_ACCESS }
        }
        return { ok: Boolean(data) }
      } catch {
        console.error('[admin] vérification administrateur interrompue')
        return { ok: false, error: ERROR_ACCESS }
      }
    },

    async listLeads(filters, limit = 200) {
      try {
        const base = client
          .from('leads')
          .select(LEAD_SELECT_COLUMNS)
          .order('created_at', { ascending: false })
          .limit(limit)
        const byStatus =
          filters.status === 'tous' ? base : base.eq('status', filters.status)
        const query =
          filters.service === 'tous' ? byStatus : byStatus.eq('service_id', filters.service)
        const { data, error } = await query
        if (error) {
          console.error('[admin] lecture des demandes impossible:', error.code ?? 'erreur')
          return { rows: [], error: ERROR_LIST }
        }
        return { rows: (data ?? []) as LeadRow[] }
      } catch {
        console.error('[admin] lecture des demandes interrompue')
        return { rows: [], error: ERROR_LIST }
      }
    },

    async updateStatus(id, status) {
      if (!isLeadStatus(status)) {
        return { row: null, error: 'Statut inconnu.' }
      }
      try {
        const { data, error } = await client
          .from('leads')
          .update({ status })
          .eq('id', id)
          .select(LEAD_SELECT_COLUMNS)
          .single()
        if (error || !data) {
          console.error('[admin] mise à jour du statut impossible:', error?.code ?? 'erreur')
          return { row: null, error: ERROR_UPDATE }
        }
        return { row: data as LeadRow }
      } catch {
        console.error('[admin] mise à jour du statut interrompue')
        return { row: null, error: ERROR_UPDATE }
      }
    },
  }
}

const shortDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Porto-Novo',
})

const longDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Porto-Novo',
})

export function formatLeadDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return shortDateFormatter.format(date)
}

export function formatLeadDateLong(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return longDateFormatter.format(date)
}

export function buildWhatsAppContactUrl(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '')
  return `https://wa.me/${digits}`
}

export function buildPhoneHref(phone: string): string {
  return `tel:${phone.replace(/[^+0-9]/g, '')}`
}

export function leadDeadlineLabel(row: Pick<LeadRow, 'deadline'>): string {
  return DEADLINE_LABELS[row.deadline] ?? row.deadline
}

export function normalizeFilters(filters: LeadFilters): LeadFilters {
  const status = (LEAD_STATUSES as readonly string[]).includes(filters.status)
    ? filters.status
    : 'tous'
  const service = (SERVICE_IDS as readonly string[]).includes(filters.service)
    ? filters.service
    : 'tous'
  return { status, service }
}
