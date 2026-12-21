import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_LEAD_FILTERS,
  LEAD_SELECT_COLUMNS,
  SERVICE_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
  buildPhoneHref,
  buildWhatsAppContactUrl,
  createAdminApi,
  formatLeadDate,
  formatLeadDateLong,
  leadDeadlineLabel,
  normalizeFilters,
  type LeadRow,
} from './admin'

type FakeResponse = { data: unknown; error: { code?: string; message?: string } | null }

type FakeCall = {
  table: string
  op: 'select' | 'update'
  columns: string | null
  values: Record<string, unknown> | null
  eqs: Array<[string, unknown]>
  order: { column: string; ascending?: boolean } | null
  limit: number | null
  terminal: 'maybeSingle' | 'single' | 'await' | null
}

function createFakeClient(handler: (call: FakeCall) => FakeResponse) {
  const calls: FakeCall[] = []

  const from = (table: string) => {
    const call: FakeCall = {
      table,
      op: 'select',
      columns: null,
      values: null,
      eqs: [],
      order: null,
      limit: null,
      terminal: null,
    }
    calls.push(call)

    const builder = {
      select(columns: string) {
        call.columns = columns
        return builder
      },
      update(values: Record<string, unknown>) {
        call.op = 'update'
        call.values = values
        return builder
      },
      eq(column: string, value: unknown) {
        call.eqs.push([column, value])
        return builder
      },
      order(column: string, options?: { ascending?: boolean }) {
        call.order = { column, ...options }
        return builder
      },
      limit(count: number) {
        call.limit = count
        return builder
      },
      maybeSingle() {
        call.terminal = 'maybeSingle'
        return Promise.resolve(handler(call))
      },
      single() {
        call.terminal = 'single'
        return Promise.resolve(handler(call))
      },
      then<TResult1 = FakeResponse, TResult2 = never>(
        onfulfilled?: ((value: FakeResponse) => TResult1 | PromiseLike<TResult1>) | null,
        onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
      ) {
        call.terminal = 'await'
        return Promise.resolve(handler(call)).then(onfulfilled, onrejected)
      },
    }

    return builder
  }

  return {
    client: { from } as unknown as SupabaseClient,
    calls,
  }
}

const lead: LeadRow = {
  id: 'lead-1',
  created_at: '2026-12-21T10:05:00.000Z',
  updated_at: '2026-12-21T10:05:00.000Z',
  first_name: 'Oscar',
  phone: '+2290153532005',
  service_id: 'froid',
  service_label: 'Froid & climatisation',
  description: 'Installer une climatisation.',
  location: 'Cotonou',
  deadline: 'urgent_48h',
  status: 'nouveau',
  source: 'site',
  consent: true,
  consent_at: '2026-12-21T10:05:00.000Z',
  page_url: 'https://ahoton-services.vercel.app/',
}

describe('createAdminApi.isAdmin', () => {
  it('vérifie la ligne admin_users de l’utilisateur connecté', async () => {
    const { client, calls } = createFakeClient(() => ({ data: { user_id: 'user-1' }, error: null }))
    const result = await createAdminApi(client).isAdmin('user-1')

    expect(result).toEqual({ ok: true })
    expect(calls).toHaveLength(1)
    expect(calls[0]).toMatchObject({
      table: 'admin_users',
      op: 'select',
      columns: 'user_id',
      eqs: [['user_id', 'user-1']],
      terminal: 'maybeSingle',
    })
  })

  it('refuse un utilisateur absent de admin_users', async () => {
    const { client } = createFakeClient(() => ({ data: null, error: null }))
    await expect(createAdminApi(client).isAdmin('user-2')).resolves.toEqual({ ok: false })
  })

  it('retourne une erreur lisible en cas d’erreur Supabase ou d’exception', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { client } = createFakeClient(() => ({
      data: null,
      error: { code: '42501', message: 'permission denied' },
    }))
    await expect(createAdminApi(client).isAdmin('user-2')).resolves.toEqual({
      ok: false,
      error: 'Impossible de vérifier vos droits d’accès.',
    })

    const throwing = createFakeClient(() => {
      throw new Error('réseau')
    })
    await expect(createAdminApi(throwing.client).isAdmin('user-2')).resolves.toEqual({
      ok: false,
      error: 'Impossible de vérifier vos droits d’accès.',
    })
    consoleError.mockRestore()
  })
})

describe('createAdminApi.listLeads', () => {
  it('lit les demandes récentes avec les colonnes prévues et la limite par défaut', async () => {
    const { client, calls } = createFakeClient(() => ({ data: [lead], error: null }))
    const result = await createAdminApi(client).listLeads(DEFAULT_LEAD_FILTERS)

    expect(result).toEqual({ rows: [lead] })
    expect(calls[0]).toMatchObject({
      table: 'leads',
      op: 'select',
      columns: LEAD_SELECT_COLUMNS,
      order: { column: 'created_at', ascending: false },
      limit: 200,
      eqs: [],
      terminal: 'await',
    })
  })

  it('applique les filtres de statut et de pôle', async () => {
    const { client, calls } = createFakeClient(() => ({ data: [], error: null }))
    await createAdminApi(client).listLeads({ status: 'contacte', service: 'btp' }, 50)

    expect(calls[0].eqs).toEqual([
      ['status', 'contacte'],
      ['service_id', 'btp'],
    ])
    expect(calls[0].limit).toBe(50)
  })

  it('retourne une liste vide et un message en cas d’erreur ou d’exception', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failing = createFakeClient(() => ({
      data: null,
      error: { code: 'PGRST301', message: 'JWT expired' },
    }))
    await expect(
      createAdminApi(failing.client).listLeads(DEFAULT_LEAD_FILTERS),
    ).resolves.toEqual({ rows: [], error: 'Impossible de charger les demandes.' })

    const throwing = createFakeClient(() => {
      throw new Error('réseau')
    })
    await expect(
      createAdminApi(throwing.client).listLeads(DEFAULT_LEAD_FILTERS),
    ).resolves.toEqual({ rows: [], error: 'Impossible de charger les demandes.' })
    consoleError.mockRestore()
  })
})

describe('createAdminApi.updateStatus', () => {
  it('met à jour uniquement le statut de la demande ciblée', async () => {
    const updated = { ...lead, status: 'contacte' as const }
    const { client, calls } = createFakeClient(() => ({ data: updated, error: null }))
    const result = await createAdminApi(client).updateStatus('lead-1', 'contacte')

    expect(result).toEqual({ row: updated })
    expect(calls[0]).toMatchObject({
      table: 'leads',
      op: 'update',
      values: { status: 'contacte' },
      eqs: [['id', 'lead-1']],
      columns: LEAD_SELECT_COLUMNS,
      terminal: 'single',
    })
  })

  it('refuse un statut inconnu sans appel réseau', async () => {
    const { client, calls } = createFakeClient(() => ({ data: null, error: null }))
    const result = await createAdminApi(client).updateStatus(
      'lead-1',
      'archive' as unknown as LeadRow['status'],
    )
    expect(result).toEqual({ row: null, error: 'Statut inconnu.' })
    expect(calls).toHaveLength(0)
  })

  it('retourne une erreur si Supabase échoue, renvoie null ou lève', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failing = createFakeClient(() => ({
      data: null,
      error: { code: '42501', message: 'RLS' },
    }))
    await expect(
      createAdminApi(failing.client).updateStatus('lead-1', 'clos'),
    ).resolves.toEqual({ row: null, error: 'Impossible de mettre à jour le statut.' })

    const empty = createFakeClient(() => ({ data: null, error: null }))
    await expect(
      createAdminApi(empty.client).updateStatus('lead-1', 'clos'),
    ).resolves.toEqual({ row: null, error: 'Impossible de mettre à jour le statut.' })

    const throwing = createFakeClient(() => {
      throw new Error('réseau')
    })
    await expect(
      createAdminApi(throwing.client).updateStatus('lead-1', 'clos'),
    ).resolves.toEqual({ row: null, error: 'Impossible de mettre à jour le statut.' })
    consoleError.mockRestore()
  })
})

describe('helpers d’affichage admin', () => {
  it('formate les dates en heure de Porto-Novo et gère les valeurs invalides', () => {
    expect(formatLeadDate(lead.created_at).replace(/\s+/g, ' ')).toBe('21/12/2026 11:05')
    const long = formatLeadDateLong(lead.created_at).replace(/\s+/g, ' ')
    expect(long).toContain('21 décembre 2026')
    expect(long).toContain('11:05')
    expect(formatLeadDate('pas-une-date')).toBe('—')
    expect(formatLeadDateLong('')).toBe('—')
  })

  it('construit les liens de contact et les libellés', () => {
    expect(buildWhatsAppContactUrl('+229 01 53 53 20 05')).toBe(
      'https://wa.me/2290153532005',
    )
    expect(buildPhoneHref('+229 01 53 53 20 05')).toBe('tel:+2290153532005')
    expect(leadDeadlineLabel({ deadline: 'ce_mois' })).toBe('Ce mois-ci')
    expect(leadDeadlineLabel({ deadline: 'inconnu' as LeadRow['deadline'] })).toBe('inconnu')
  })

  it('normalise les filtres et expose les options complètes', () => {
    expect(normalizeFilters({ status: 'qualifie', service: 'sante' })).toEqual({
      status: 'qualifie',
      service: 'sante',
    })
    expect(
      normalizeFilters({
        status: 'inconnu' as LeadRow['status'],
        service: 'inconnu' as LeadRow['service_id'],
      }),
    ).toEqual(DEFAULT_LEAD_FILTERS)
    expect(STATUS_FILTER_OPTIONS).toHaveLength(5)
    expect(SERVICE_FILTER_OPTIONS).toHaveLength(8)
  })
})
