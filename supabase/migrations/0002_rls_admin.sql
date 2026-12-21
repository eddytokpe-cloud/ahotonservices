-- 0002_rls_admin.sql
-- Comptes administrateurs et isolation des données par RLS.
-- À exécuter après 0001_leads.sql.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table public.admin_users is
  'Utilisateurs Supabase Auth autorisés à lire et mettre à jour les demandes';

-- Fonction d'appartenance à l'équipe admin.
-- security definer avec search_path fixé pour éviter tout détournement.
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users a
    where a.user_id = uid
  );
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated;
grant execute on function public.is_admin(uuid) to service_role;

-- RLS activée sur les deux tables.
alter table public.leads enable row level security;
alter table public.admin_users enable row level security;

-- Aucun droit de table pour les rôles public, anon et authenticated par défaut.
revoke all on table public.leads from public, anon, authenticated;
revoke all on table public.admin_users from public, anon, authenticated;

-- Les administrateurs authentifiés peuvent lire et mettre à jour les demandes.
-- Ils ne peuvent ni insérer ni supprimer : l'insertion passe par service_role.
grant select, update on table public.leads to authenticated;
grant select on table public.admin_users to authenticated;
grant all on table public.leads to service_role;
grant all on table public.admin_users to service_role;

-- Aucune policy pour anon : les visiteurs ne lisent jamais la table leads.
-- Lecture des demandes réservée aux administrateurs.
drop policy if exists "leads_select_admin" on public.leads;
create policy "leads_select_admin"
  on public.leads
  for select
  to authenticated
  using (public.is_admin(auth.uid()));

-- Mise à jour du statut réservée aux administrateurs.
drop policy if exists "leads_update_admin" on public.leads;
create policy "leads_update_admin"
  on public.leads
  for update
  to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- Un utilisateur authentifié peut seulement vérifier sa propre ligne admin.
drop policy if exists "admin_users_select_self" on public.admin_users;
create policy "admin_users_select_self"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- Aucune policy insert ni delete sur leads : service_role (serveur) insère,
-- personne ne supprime depuis l'API publique.
