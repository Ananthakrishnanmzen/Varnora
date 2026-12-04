-- VARNORA — Arts Day 2026 (Santhigiri College of Computer Sciences)
-- ADDITIVE MIGRATION ONLY:
-- Creates a separate `public.certificate_rosters` table to save Certificate Desk member names.
-- 100% SAFE: Does NOT touch, alter, or remove any existing rows or scores in `public.event_results`.
-- Paste & run this script in Supabase -> SQL Editor -> New Query -> Run.

create table if not exists public.certificate_rosters (
  result_id text primary key,
  member_names jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Grant table privileges to Supabase API roles (anon & authenticated)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.certificate_rosters to anon, authenticated;

-- Enable Row Level Security (RLS)
alter table public.certificate_rosters enable row level security;

drop policy if exists "Certificate desk can read certificate rosters" on public.certificate_rosters;
create policy "Certificate desk can read certificate rosters"
  on public.certificate_rosters
  for select
  using (true);

drop policy if exists "Certificate desk can insert certificate rosters" on public.certificate_rosters;
create policy "Certificate desk can insert certificate rosters"
  on public.certificate_rosters
  for insert
  with check (true);

drop policy if exists "Certificate desk can update certificate rosters" on public.certificate_rosters;
create policy "Certificate desk can update certificate rosters"
  on public.certificate_rosters
  for update
  using (true)
  with check (true);

drop policy if exists "Certificate desk can delete certificate rosters" on public.certificate_rosters;
create policy "Certificate desk can delete certificate rosters"
  on public.certificate_rosters
  for delete
  using (true);

-- Safely enable Realtime replication (idempotent — safe to re-run)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'certificate_rosters'
  ) then
    alter publication supabase_realtime add table public.certificate_rosters;
  end if;
end $$;
