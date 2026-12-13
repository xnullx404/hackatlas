-- HackAtlas Intelligence Center: repository snapshots.
-- Run in Supabase Dashboard → SQL Editor. Idempotent; safe to re-run.
--
-- The site works without this table (live GitHub data + catalog fallback);
-- snapshots add history: star-growth "Trending" on /intelligence and the
-- recorded-activity timeline on tool pages. Rows are written once a day by
-- GET /api/cron/snapshot using the Supabase service-role key (which
-- bypasses RLS). There is deliberately NO public write policy: anon and
-- authenticated users can read snapshots but can never insert/update/delete
-- them. To backfill manually, insert from the SQL editor (runs as a
-- privileged role) or with the service-role key — never from the browser.
--
-- This migration only creates its own table; it does not touch the
-- categories/tools/submissions tables or their existing policies.

create extension if not exists "pgcrypto";

-- One row per tool per capture. `tool_slug` is plain text (FK-ish, matching
-- tools.slug) rather than a hard foreign key, so snapshot history survives
-- catalog edits/removals and demo/seed slugs can be recorded before they
-- exist in the tools table.
create table if not exists public.repository_snapshots (
  id uuid primary key default gen_random_uuid(),
  tool_slug text not null,
  stars int check (stars is null or stars >= 0),
  forks int check (forks is null or forks >= 0),
  open_issues int check (open_issues is null or open_issues >= 0),
  pushed_at timestamptz,
  archived boolean,
  captured_at timestamptz not null default now()
);

create index if not exists repository_snapshots_tool_captured_idx
  on public.repository_snapshots (tool_slug, captured_at desc);

create index if not exists repository_snapshots_captured_idx
  on public.repository_snapshots (captured_at desc);

-- Row Level Security -------------------------------------------------------
alter table public.repository_snapshots enable row level security;

-- Public read: snapshot history is displayed on /intelligence and tool
-- pages, so anyone may read it.
drop policy if exists "repository_snapshots public read"
  on public.repository_snapshots;
create policy "repository_snapshots public read"
  on public.repository_snapshots for select
  to anon, authenticated
  using (true);

-- No insert/update/delete policies are created on purpose. With RLS
-- enabled and no write policy, anon/authenticated writes are denied; only
-- the service-role key (used server-side by the cron route) and direct
-- SQL-editor access can write.
