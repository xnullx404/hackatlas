-- HackAtlas migration: public user accounts (roles, profiles, bookmarks)
-- ============================================================================
-- Run this ONCE in Supabase Dashboard → SQL Editor, AFTER schema.sql/seed.sql.
-- It is idempotent: safe to re-run.
--
-- ⚠️ ROLLOUT ORDER (see README "Public user accounts"):
--   1. Run this whole file.
--   2. Run the make-me-admin UPDATE at the bottom with YOUR email.
--   3. Deploy the new code (push to GitHub → Vercel auto-deploys).
--   4. ONLY THEN re-enable "Allow new users to sign up" in
--      Supabase → Authentication settings.
-- Enabling sign-ups before step 1 would give any stranger full write access
-- to the catalog (the old single-admin policies trust any logged-in user).
-- ============================================================================

-- Profiles --------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

-- Helper: is the current user an admin? --------------------------------------
-- SECURITY DEFINER so RLS policies can check the profiles table without
-- recursing into profiles' own RLS policies.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Helper: current user's role (null when logged out / no profile yet). -------
create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;


alter table public.profiles enable row level security;

grant select, insert, update on public.profiles to authenticated;

-- Users can read their own profile; admins can read everyone's.
drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

-- Self-heal insert (normally the trigger below creates the row). A user may
-- only ever create their own profile, and only with the plain 'user' role.
drop policy if exists "profiles insert own as user" on public.profiles;
create policy "profiles insert own as user"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid() and role = 'user');

-- Users may update their own profile, but the role must stay exactly what it
-- already is — nobody can promote themselves. Role changes happen only via
-- SQL (service role / dashboard), never from the app.
drop policy if exists "profiles update own keep role" on public.profiles;
create policy "profiles update own keep role"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.current_role());

-- Auto-create a profile row whenever someone signs up. ------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for accounts that already exist (the owner). --------------
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- Bookmarks -------------------------------------------------------------------
create table if not exists public.bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  tool_slug text not null references public.tools (slug)
    on update cascade on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, tool_slug)
);

alter table public.bookmarks enable row level security;

grant select, insert, delete on public.bookmarks to authenticated;

drop policy if exists "bookmarks own rows" on public.bookmarks;
create policy "bookmarks own rows"
  on public.bookmarks for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Submissions: remember who submitted -----------------------------------------
alter table public.submissions
  add column if not exists submitted_by uuid;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'submissions_submitted_by_fkey'
      and conrelid = 'public.submissions'::regclass
  ) then
    alter table public.submissions
      add constraint submissions_submitted_by_fkey
      foreign key (submitted_by) references auth.users (id)
      on delete set null;
  end if;
end $$;

create index if not exists submissions_submitted_by_idx
  on public.submissions (submitted_by);

-- Replace the old "any authenticated user is admin" write policies ------------
-- Catalog stays publicly readable (existing "… public read" policies remain).

drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write"
  on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "tools admin write" on public.tools;
create policy "tools admin write"
  on public.tools for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Submissions: anyone may insert as pending, but may only claim their own
-- user id (anonymous inserts must leave submitted_by null).
drop policy if exists "submissions public insert" on public.submissions;
create policy "submissions public insert"
  on public.submissions for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and (submitted_by is null or submitted_by = auth.uid())
  );

-- Users can read back their own submissions (for "my submissions").
drop policy if exists "submissions read own" on public.submissions;
create policy "submissions read own"
  on public.submissions for select
  to authenticated
  using (submitted_by = auth.uid());

-- Only admins can review / modify / delete submissions.
drop policy if exists "submissions admin all" on public.submissions;
create policy "submissions admin all"
  on public.submissions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- FINAL STEP — make yourself admin.
-- Replace YOUR_EMAIL with the email you log in to /admin with, remove the
-- leading "--", and run this line (in this same SQL editor session or a new
-- query). Until you do, NO account has admin access and /admin will refuse
-- everyone, including you.
-- ============================================================================
-- update public.profiles set role = 'admin' where email = 'YOUR_EMAIL';
