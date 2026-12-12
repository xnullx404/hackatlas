-- HackAtlas database schema
-- Run this in Supabase Dashboard → SQL Editor, then run seed.sql.

create extension if not exists "pgcrypto";

-- Categories ---------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text not null default '◎',
  description text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Tools --------------------------------------------------------------------
-- `category` stores the category slug (matches the bundled seed data).
create table if not exists public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text not null default '',
  description text not null default '',
  category text not null references public.categories(slug) on update cascade,
  difficulty text not null default 'Beginner'
    check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  language text not null default '—',
  license text not null default '',
  github_url text not null,
  stars int not null default 0,
  install_command text not null default '',
  usage_example text not null default '',
  featured boolean not null default false,
  platforms text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tools_category_idx on public.tools (category);
create index if not exists tools_stars_idx on public.tools (stars desc);

-- Submissions --------------------------------------------------------------
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  tool_name text not null,
  github_url text not null,
  category text not null,
  description text not null default '',
  submitter_name text,
  submitter_email text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists submissions_status_idx on public.submissions (status);

-- Row Level Security -------------------------------------------------------
alter table public.categories enable row level security;
alter table public.tools enable row level security;
alter table public.submissions enable row level security;

-- Public (anon) can read the catalog.
drop policy if exists "categories public read" on public.categories;
create policy "categories public read"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "tools public read" on public.tools;
create policy "tools public read"
  on public.tools for select
  to anon, authenticated
  using (true);

-- Public can submit tools (insert only, always as pending).
drop policy if exists "submissions public insert" on public.submissions;
create policy "submissions public insert"
  on public.submissions for insert
  to anon, authenticated
  with check (status = 'pending');

-- Admin (any authenticated user — this is a single-admin site; do NOT enable
-- public sign-ups in Supabase Auth settings) can do everything.
drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write"
  on public.categories for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "tools admin write" on public.tools;
create policy "tools admin write"
  on public.tools for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "submissions admin all" on public.submissions;
create policy "submissions admin all"
  on public.submissions for all
  to authenticated
  using (true)
  with check (true);
