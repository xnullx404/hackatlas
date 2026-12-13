-- HackAtlas Mission Maps: learning progress per user.
-- Run in Supabase Dashboard → SQL Editor. Idempotent; safe to re-run.
-- The learn pages work without this (localStorage fallback) — this enables
-- account-synced progress across devices for signed-in users.
--
-- One row per (user, mission):
--   completed_steps  jsonb array of step indexes, e.g. [0, 1, 2]
--   quiz_score       best knowledge-check score (null until attempted)
--   quiz_total       questions in that check (so scores stay interpretable
--                    if a mission's quiz changes later)

create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_slug text not null
    check (char_length(mission_slug) between 1 and 100),
  completed_steps jsonb not null default '[]'::jsonb
    check (jsonb_typeof(completed_steps) = 'array'),
  quiz_score int
    check (quiz_score is null or quiz_score >= 0),
  quiz_total int
    check (quiz_total is null or quiz_total > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, mission_slug)
);

create index if not exists learning_progress_user_idx
  on public.learning_progress (user_id);

alter table public.learning_progress enable row level security;

-- Own rows only. Upsert from the client needs both insert and update.
drop policy if exists "learning_progress_select_own" on public.learning_progress;
create policy "learning_progress_select_own"
  on public.learning_progress for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "learning_progress_insert_own" on public.learning_progress;
create policy "learning_progress_insert_own"
  on public.learning_progress for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "learning_progress_update_own" on public.learning_progress;
create policy "learning_progress_update_own"
  on public.learning_progress for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "learning_progress_delete_own" on public.learning_progress;
create policy "learning_progress_delete_own"
  on public.learning_progress for delete
  to authenticated
  using (auth.uid() = user_id);
