import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const readMigration = (name: string) =>
  readFileSync(resolve(process.cwd(), 'supabase/migrations', name), 'utf8')

const schema = readMigration('0001_leads.sql')
const rls = readMigration('0002_rls_admin.sql')
const allSql = `${schema}\n${rls}`

describe('migration 0001_leads.sql', () => {
  it('crée la table leads avec les colonnes attendues', () => {
    expect(schema).toMatch(/create table if not exists public\.leads/i)
    for (const column of [
      'id uuid primary key',
      'created_at timestamptz',
      'updated_at timestamptz',
      'first_name text not null',
      'phone text not null',
      'service_id text not null',
      'service_label text not null',
      'description text not null',
      'location text not null',
      'deadline text not null',
      'status text not null',
      'source text not null',
      'consent boolean not null',
      'consent_at timestamptz',
      'page_url text',
    ]) {
      expect(schema).toContain(column)
    }
  })

  it('encadre les valeurs autorisées par des contraintes', () => {
    for (const service of [
      'renovation',
      'froid',
      'btp',
      'transport',
      'sante',
      'services',
      'je_ne_sais_pas',
    ]) {
      expect(schema).toContain(`'${service}'`)
    }
    for (const deadline of ['urgent_48h', 'sous_2_semaines', 'ce_mois', 'pas_presse']) {
      expect(schema).toContain(`'${deadline}'`)
    }
    expect(schema).toMatch(/status in \('nouveau', 'contacte', 'qualifie', 'clos'\)/)
    expect(schema).toMatch(/consent is true/)
    expect(schema).toMatch(/phone ~ '\^\\\+\[0-9\]\{8,15\}\$'/)
    expect(schema).toMatch(/char_length\(description\) between 3 and 600/)
    expect(schema).toMatch(/char_length\(page_url\) <= 500/)
  })

  it('maintient updated_at par trigger et indexe created_at et status', () => {
    expect(schema).toContain('create trigger leads_set_updated_at')
    expect(schema).toContain('before update on public.leads')
    expect(schema).toContain('leads_created_at_idx')
    expect(schema).toContain('leads_status_idx')
  })
})

describe('migration 0002_rls_admin.sql', () => {
  it('active la RLS sur leads et admin_users', () => {
    expect(rls).toMatch(/alter table public\.leads enable row level security/i)
    expect(rls).toMatch(/alter table public\.admin_users enable row level security/i)
  })

  it('définit is_admin en security definer avec search_path fixé', () => {
    expect(rls).toMatch(/create or replace function public\.is_admin\(uid uuid\)/i)
    expect(rls).toMatch(/security definer/i)
    expect(rls).toMatch(/set search_path = public/i)
    expect(rls).toMatch(/from public\.admin_users a/i)
    expect(rls).toMatch(/revoke all on function public\.is_admin\(uuid\) from public/i)
    expect(rls).toMatch(/grant execute on function public\.is_admin\(uuid\) to authenticated/i)
  })

  it('retire tous les droits par défaut puis n’accorde que le nécessaire', () => {
    expect(rls).toMatch(/revoke all on table public\.leads from public, anon, authenticated/i)
    expect(rls).toMatch(/revoke all on table public\.admin_users from public, anon, authenticated/i)
    expect(rls).toMatch(/grant select, update on table public\.leads to authenticated/i)
    expect(rls).toMatch(/grant select on table public\.admin_users to authenticated/i)
    expect(rls).not.toMatch(/grant (insert|delete|all)[^;]*on table public\.leads to (anon|authenticated|public)/i)
    expect(rls).not.toMatch(/grant [^;]*on table public\.admin_users to anon/i)
  })

  it('réserve lecture et mise à jour des demandes aux seuls administrateurs', () => {
    const adminPolicies = rls.match(/create policy[\s\S]*?;/gi) ?? []
    expect(adminPolicies).toHaveLength(3)

    const leadsPolicies = adminPolicies.filter((policy) => policy.includes('on public.leads'))
    expect(leadsPolicies).toHaveLength(2)
    for (const policy of leadsPolicies) {
      expect(policy).toMatch(/for (select|update)/i)
      expect(policy).toMatch(/to authenticated/i)
      expect(policy).toMatch(/public\.is_admin\(auth\.uid\(\)\)/i)
    }

    const adminUsersPolicy = adminPolicies.find((policy) =>
      policy.includes('on public.admin_users'),
    )
    expect(adminUsersPolicy).toMatch(/for select/i)
    expect(adminUsersPolicy).toMatch(/to authenticated/i)
    expect(adminUsersPolicy).toMatch(/using \(user_id = auth\.uid\(\)\)/i)
  })

  it('n’ouvre aucune policy publique, d’insertion ou de suppression', () => {
    expect(allSql).not.toMatch(/create policy[^;]*to\s+(anon|public)/i)
    expect(allSql).not.toMatch(/create policy[^;]*for\s+(insert|delete|all)/i)
    expect(allSql).not.toMatch(/using\s*\(\s*true\s*\)/i)
    expect(allSql).not.toMatch(/with check\s*\(\s*true\s*\)/i)
    expect(rls).toMatch(/grant all on table public\.leads to service_role/i)
    expect(rls).toMatch(/grant all on table public\.admin_users to service_role/i)
  })
})
