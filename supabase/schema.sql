-- VARNORA — Arts Day 2026 (Santhigiri College of Computer Sciences)
-- Paste & run this entire script in Supabase -> SQL Editor -> New Query -> Run.

create table if not exists public.event_results (
  id uuid primary key default gen_random_uuid(),
  event_id text not null,
  event_name text not null,
  category text not null check (category in ('individual', 'group')),
  position text not null check (position in ('1st', '2nd', '3rd')),
  department text not null check (
    department in (
      'Animation & Graphic Design',
      'Commerce',
      'Computer Science',
      'Management',
      'Psychology',
      'Social Work'
    )
  ),
  participants text not null,
  chest_numbers text not null,
  score integer not null default 0,
  stage text not null,
  venue text not null,
  day text not null,
  date text not null,
  time text not null,
  created_at timestamptz not null default now()
);

-- Index for fast sorting by newest results and event lookups
create index if not exists idx_event_results_created_at
  on public.event_results (created_at desc);

create index if not exists idx_event_results_event_id
  on public.event_results (event_id);

-- Enable Row Level Security (RLS)
alter table public.event_results enable row level security;

drop policy if exists "Public can read VARNORA results" on public.event_results;
create policy "Public can read VARNORA results"
  on public.event_results
  for select
  using (true);

drop policy if exists "Festival desk can insert VARNORA results" on public.event_results;
create policy "Festival desk can insert VARNORA results"
  on public.event_results
  for insert
  with check (true);

drop policy if exists "Festival desk can update VARNORA results" on public.event_results;
create policy "Festival desk can update VARNORA results"
  on public.event_results
  for update
  using (true)
  with check (true);

drop policy if exists "Festival desk can delete VARNORA results" on public.event_results;
create policy "Festival desk can delete VARNORA results"
  on public.event_results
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
      and tablename = 'event_results'
  ) then
    alter publication supabase_realtime add table public.event_results;
  end if;
end $$;

-- Separate table for Certificate Desk member names (never touches event_results scores/display)
create table if not exists public.certificate_rosters (
  result_id text primary key,
  member_names jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.certificate_rosters to anon, authenticated;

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

-- Separate settings table for Admin Public/Private Certificates master switch
create table if not exists public.festival_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.festival_settings (key, value)
values ('public_certificates', '{"enabled": false}'::jsonb)
on conflict (key) do nothing;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.festival_settings to anon, authenticated;

alter table public.festival_settings enable row level security;

drop policy if exists "Public can read VARNORA settings" on public.festival_settings;
create policy "Public can read VARNORA settings"
  on public.festival_settings for select to anon, authenticated using (true);

drop policy if exists "Admin can insert VARNORA settings" on public.festival_settings;
create policy "Admin can insert VARNORA settings"
  on public.festival_settings for insert to anon, authenticated with check (true);

drop policy if exists "Admin can update VARNORA settings" on public.festival_settings;
create policy "Admin can update VARNORA settings"
  on public.festival_settings for update to anon, authenticated using (true) with check (true);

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
