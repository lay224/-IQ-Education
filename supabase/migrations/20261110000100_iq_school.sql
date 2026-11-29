-- IQ School : établissements et adhésions
-- À exécuter dans le SQL Editor du projet Supabase lié.

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  city text not null check (char_length(trim(city)) between 1 and 100),
  country text not null default 'Guinée',
  school_type text not null default 'school'
    check (school_type in ('school', 'college', 'high_school', 'university')),
  description text not null default '',
  is_public boolean not null default true,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.school_memberships (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'teacher', 'student')),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, user_id)
);

create index if not exists schools_name_idx on public.schools (name);
create index if not exists schools_city_idx on public.schools (city);
create index if not exists school_memberships_user_idx
  on public.school_memberships (user_id, status);
create index if not exists school_memberships_school_idx
  on public.school_memberships (school_id, status);

alter table public.schools enable row level security;
alter table public.school_memberships enable row level security;

create or replace function public.iq_school_is_admin(p_school_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.school_memberships m
    where m.school_id = p_school_id
      and m.user_id = (select auth.uid())
      and m.role = 'admin'
      and m.status = 'approved'
  );
$$;

revoke all on function public.iq_school_is_admin(uuid) from public;
grant execute on function public.iq_school_is_admin(uuid) to authenticated;

drop policy if exists "IQ School public directory" on public.schools;
create policy "IQ School public directory"
on public.schools for select
to authenticated
using (is_public = true or public.iq_school_is_admin(id));

drop policy if exists "IQ School membership visibility" on public.school_memberships;
create policy "IQ School membership visibility"
on public.school_memberships for select
to authenticated
using (
  user_id = (select auth.uid())
  or public.iq_school_is_admin(school_id)
);

create or replace function public.iq_school_create(
  p_name text,
  p_city text,
  p_country text default 'Guinée',
  p_school_type text default 'school',
  p_description text default ''
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_school_id uuid;
begin
  if v_user_id is null then
    raise exception 'Connexion obligatoire.';
  end if;

  if p_name is null or char_length(trim(p_name)) not between 2 and 120 then
    raise exception 'Le nom doit contenir entre 2 et 120 caractères.';
  end if;

  if p_city is null or char_length(trim(p_city)) not between 1 and 100 then
    raise exception 'La ville est obligatoire.';
  end if;

  if p_school_type not in ('school', 'college', 'high_school', 'university') then
    raise exception 'Type d’établissement invalide.';
  end if;

  insert into public.schools
    (name, city, country, school_type, description, created_by)
  values
    (trim(p_name), trim(p_city), coalesce(nullif(trim(p_country), ''), 'Guinée'),
     p_school_type, coalesce(trim(p_description), ''), v_user_id)
  returning id into v_school_id;

  insert into public.school_memberships (school_id, user_id, role, status)
  values (v_school_id, v_user_id, 'admin', 'approved');

  return v_school_id;
end;
$$;

create or replace function public.iq_school_request_membership(
  p_school_id uuid,
  p_role text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_membership_id uuid;
  v_status text;
begin
  if v_user_id is null then
    raise exception 'Connexion obligatoire.';
  end if;

  if p_role not in ('student', 'teacher') then
    raise exception 'Rôle demandé invalide.';
  end if;

  if not exists (
    select 1 from public.schools s
    where s.id = p_school_id and s.is_public = true
  ) then
    raise exception 'Établissement introuvable.';
  end if;

  select m.id, m.status into v_membership_id, v_status
  from public.school_memberships m
  where m.school_id = p_school_id and m.user_id = v_user_id;

  if v_status in ('pending', 'approved') then
    raise exception 'Tu as déjà une demande ou une adhésion pour cet établissement.';
  end if;

  if v_membership_id is null then
    insert into public.school_memberships (school_id, user_id, role, status)
    values (p_school_id, v_user_id, p_role, 'pending')
    returning id into v_membership_id;
  else
    update public.school_memberships
    set role = p_role, status = 'pending', updated_at = now()
    where id = v_membership_id;
  end if;

  return v_membership_id;
end;
$$;

create or replace function public.iq_school_review_membership(
  p_membership_id uuid,
  p_approved boolean
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_school_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Connexion obligatoire.';
  end if;

  select m.school_id into v_school_id
  from public.school_memberships m
  where m.id = p_membership_id
    and m.status = 'pending'
    and m.role in ('student', 'teacher');

  if v_school_id is null then
    raise exception 'Demande introuvable ou déjà traitée.';
  end if;

  if not public.iq_school_is_admin(v_school_id) then
    raise exception 'Tu ne peux pas administrer cet établissement.';
  end if;

  update public.school_memberships
  set status = case when p_approved then 'approved' else 'rejected' end,
      updated_at = now()
  where id = p_membership_id;

  return true;
end;
$$;

revoke all on function public.iq_school_create(text, text, text, text, text) from public;
revoke all on function public.iq_school_request_membership(uuid, text) from public;
revoke all on function public.iq_school_review_membership(uuid, boolean) from public;

grant execute on function public.iq_school_create(text, text, text, text, text) to authenticated;
grant execute on function public.iq_school_request_membership(uuid, text) to authenticated;
grant execute on function public.iq_school_review_membership(uuid, boolean) to authenticated;

grant select on public.schools to authenticated;
grant select on public.school_memberships to authenticated;