-- 0001_leads.sql
-- Table des demandes envoyées depuis l'assistant du site.
-- L'insertion se fait uniquement côté serveur avec la clé service_role.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  first_name text not null
    check (char_length(first_name) between 2 and 60),
  phone text not null
    check (phone ~ '^\+[0-9]{8,15}$'),
  service_id text not null
    check (service_id in (
      'renovation',
      'froid',
      'btp',
      'transport',
      'sante',
      'services',
      'je_ne_sais_pas'
    )),
  service_label text not null
    check (char_length(service_label) between 1 and 80),
  description text not null
    check (char_length(description) between 3 and 600),
  location text not null
    check (char_length(location) between 2 and 120),
  deadline text not null
    check (deadline in (
      'urgent_48h',
      'sous_2_semaines',
      'ce_mois',
      'pas_presse'
    )),
  status text not null default 'nouveau'
    check (status in ('nouveau', 'contacte', 'qualifie', 'clos')),
  source text not null default 'site'
    check (char_length(source) between 1 and 40),
  consent boolean not null default false
    check (consent is true),
  consent_at timestamptz not null default now(),
  page_url text
    check (page_url is null or char_length(page_url) <= 500)
);

comment on table public.leads is 'Demandes reçues via l''assistant du site AHOTON SERVICES';
comment on column public.leads.status is 'nouveau | contacte | qualifie | clos, imposé par défaut à nouveau';
comment on column public.leads.source is 'Origine de la demande, imposée à site côté serveur';

create index if not exists leads_created_at_idx
  on public.leads (created_at desc);

create index if not exists leads_status_idx
  on public.leads (status);

create or replace function public.set_leads_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists leads_set_updated_at on public.leads;

create trigger leads_set_updated_at
  before update on public.leads
  for each row
  execute function public.set_leads_updated_at();
