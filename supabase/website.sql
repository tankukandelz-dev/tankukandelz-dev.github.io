-- DD Co., Ltd. website: storage for text and photos.
-- Run once in the same Supabase project as the restaurant daily book
-- (SQL Editor > New query > paste > Run). It is safe to run again.
-- It adds to the project and changes nothing in the daily book or the POS.

create table if not exists public.site_content (
  key text primary key check (key ~ '^[a-z]{1,30}$'),
  value jsonb not null check (length(value::text) < 500000),
  before jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

-- Everyone can read the website. Only the owner can change it.
drop policy if exists "website read" on public.site_content;
create policy "website read" on public.site_content for select using (true);
drop policy if exists "website owner adds" on public.site_content;
create policy "website owner adds" on public.site_content for insert to authenticated with check ((select public.is_owner()));
drop policy if exists "website owner changes" on public.site_content;
create policy "website owner changes" on public.site_content for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()));
drop policy if exists "website owner removes" on public.site_content;
create policy "website owner removes" on public.site_content for delete to authenticated using ((select public.is_owner()));

-- Photos: anyone can see them, only the owner can add or remove them. 10 MB each.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-photos', 'site-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "website photos owner lists" on storage.objects;
create policy "website photos owner lists" on storage.objects for select to authenticated using (bucket_id = 'site-photos' and (select public.is_owner()));
drop policy if exists "website photos owner adds" on storage.objects;
create policy "website photos owner adds" on storage.objects for insert to authenticated with check (bucket_id = 'site-photos' and (select public.is_owner()));
drop policy if exists "website photos owner removes" on storage.objects;
create policy "website photos owner removes" on storage.objects for delete to authenticated using (bucket_id = 'site-photos' and (select public.is_owner()));

select 'Website storage is ready' as result;
