-- HackAtlas Mission Planner: saved missions per user.
-- Run in Supabase Dashboard → SQL Editor. Idempotent; safe to re-run.
-- The planner works without this (localStorage fallback) — this enables
-- account-synced saved missions.

create table if not exists public.saved_missions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_slug text not null,
  target text not null default '',
  skill text not null default 'beginner'
    check (skill in ('beginner', 'intermediate', 'advanced')),
  os text not null default 'kali'
    check (os in ('kali', 'ubuntu', 'macos', 'windows')),
  plan_markdown text not null default '',
  created_at timestamptz not null default now()
);

alter table public.saved_missions enable row level security;

drop policy if exists "saved_missions_select_own" on public.saved_missions;
create policy "saved_missions_select_own"
  on public.saved_missions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "saved_missions_insert_own" on public.saved_missions;
create policy "saved_missions_insert_own"
  on public.saved_missions for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "saved_missions_delete_own" on public.saved_missions;
create policy "saved_missions_delete_own"
  on public.saved_missions for delete
  to authenticated
  using (auth.uid() = user_id);
