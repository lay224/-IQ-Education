-- IQ School: public profiles and protected school assets

alter table public.schools
  add column if not exists address text not null default '',
  add column if not exists phone text not null default '',
  add column if not exists email text not null default '',
  add column if not exists website text not null default '',
  add column if not exists logo_url text not null default '',
  add column if not exists cover_url text not null default '';

grant update on public.schools to authenticated;

drop policy if exists "IQ School admin updates own school" on public.schools;

create policy "IQ School admin updates own school"
on public.schools
for update
to authenticated
using (public.iq_school_is_admin(id))
with check (public.iq_school_is_admin(id));

-- Public bucket: images are public to view, but only school admins may upload or modify them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'school-assets',
  'school-assets',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "IQ School assets public read" on storage.objects;
create policy "IQ School assets public read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'school-assets');

drop policy if exists "IQ School admins upload assets" on storage.objects;
create policy "IQ School admins upload assets"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'school-assets'
  and exists (
    select 1
    from public.school_memberships m
    where m.school_id::text = split_part(name, '/', 1)
      and m.user_id = (select auth.uid())
      and m.role = 'admin'
      and m.status = 'approved'
  )
);

drop policy if exists "IQ School admins update assets" on storage.objects;
create policy "IQ School admins update assets"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'school-assets'
  and exists (
    select 1
    from public.school_memberships m
    where m.school_id::text = split_part(name, '/', 1)
      and m.user_id = (select auth.uid())
      and m.role = 'admin'
      and m.status = 'approved'
  )
)
with check (
  bucket_id = 'school-assets'
  and exists (
    select 1
    from public.school_memberships m
    where m.school_id::text = split_part(name, '/', 1)
      and m.user_id = (select auth.uid())
      and m.role = 'admin'
      and m.status = 'approved'
  )
);

drop policy if exists "IQ School admins delete assets" on storage.objects;
create policy "IQ School admins delete assets"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'school-assets'
  and exists (
    select 1
    from public.school_memberships m
    where m.school_id::text = split_part(name, '/', 1)
      and m.user_id = (select auth.uid())
      and m.role = 'admin'
      and m.status = 'approved'
  )
);
