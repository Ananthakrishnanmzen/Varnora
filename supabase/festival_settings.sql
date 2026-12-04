-- VARNORA — Arts Day 2026 (Santhigiri College of Computer Sciences)
-- ADDITIVE MIGRATION ONLY:
-- Creates a small `public.festival_settings` table for the Admin Public/Private Certificates toggle.
-- 100% SAFE: Does NOT touch, alter, or remove any data in `public.event_results` or `public.certificate_rosters`.
-- Paste & run this script in Supabase -> SQL Editor -> New Query -> Run.

create table if not exists public.festival_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Default to Private (enabled = false) until Admin turns Public Certificates ON
insert into public.festival_settings (key, value)
values ('public_certificates', '{"enabled": false}'::jsonb)
on conflict (key) do nothing;

-- Grant API role privileges (anon & authenticated)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.festival_settings to anon, authenticated;

-- Enable Row Level Security (RLS)
alter table public.festival_settings enable row level security;

drop policy if exists "Public can read VARNORA settings" on public.festival_settings;
create policy "Public can read VARNORA settings"
  on public.festival_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can insert VARNORA settings" on public.festival_settings;
create policy "Admin can insert VARNORA settings"
  on public.festival_settings
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin can update VARNORA settings" on public.festival_settings;
create policy "Admin can update VARNORA settings"
  on public.festival_settings
  for update
  to anon, authenticated
  using (true)
  with check (true);

-- Safely enable Realtime replication so Public/Private switch updates all screens live
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'festival_settings'
  ) then
    alter publication supabase_realtime add table public.festival_settings;
  end if;
end $$;
