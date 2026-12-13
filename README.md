# HackAtlas 🗺️

**HACKATLAS — THE OPEN-SOURCE CYBERSECURITY INTELLIGENCE PLATFORM**

*Discover the tools. Understand the ecosystem. Master the knowledge.*

**hackatlas.me** — discover open-source cybersecurity tools, track repository health, explore how tools connect, compare them honestly, plan real workflows, and learn through interactive missions and a command academy.

Every tool gets a plain-English description, difficulty rating, install command with a copy button, a real usage example, live repository intelligence (stars, forks, issues, maintenance status from the GitHub API), and a link to the official repository. Visitors can search, filter, and submit tools; registered users can bookmark tools, save mission plans and learning progress; the owner manages everything from a built-in, role-protected admin panel.

> ⚠️ Educational and authorized testing only. See `/disclaimer` on the site.

## Stack

- **Next.js 15** (App Router, TypeScript) + **Tailwind CSS** — dark terminal-inspired theme
- **Supabase** — Postgres database + Auth (public accounts with role-based access: `user` / `admin`)
- **Vercel** — hosting (free tier is plenty)

**Demo mode:** with no Supabase env vars set, the site renders fully from the bundled seed catalog (31 tools, 9 categories) and the admin panel shows setup instructions. Connect Supabase when ready — no code changes needed.

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

That works immediately in demo mode. To connect your real database, do the Supabase setup below, copy `.env.example` to `.env.local`, fill in the values, and restart.

## Supabase setup (one time, ~10 minutes)

1. Create a free project at [supabase.com](https://supabase.com) (any region; pick one close to your audience).
2. In the dashboard go to **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `categories`, `tools`, and `submissions` tables with row-level security. Then run [`supabase/migration-users.sql`](supabase/migration-users.sql) the same way — it adds `profiles` (roles), `bookmarks`, and locks catalog writes to the `admin` role only. **Do not skip the migration**: without it, any logged-in user has full write access.
3. Run [`supabase/seed.sql`](supabase/seed.sql) the same way to load the starter catalog (9 categories, 31 tools). Safe to re-run — it upserts on slug.
4. Create your admin login: **Authentication → Users → Add user** — your email + a strong password. Then make that account admin by running the final `update public.profiles set role = 'admin' where email = 'YOUR_EMAIL';` line from the migration (with your email). Public sign-ups can stay **disabled** until you finish the rollout below.
5. Get your keys: **Project Settings → API** — copy the **Project URL** and the **anon public** key.
6. Set the environment variables (see `.env.example`):
   - Locally: create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - On Vercel: Project → Settings → Environment Variables, same two names.
7. Restart / redeploy. Visit `/admin`, log in, and you're in.

The `SUPABASE_SERVICE_ROLE_KEY` (same API settings page) is only needed for the optional star-refresh script. Never expose it in the browser or commit it.

## Public user accounts (login, sign-up, bookmarks)

Visitors can create accounts at `/signup`, log in at `/login`, bookmark tools (⚐ flag on any tool card / tool page), and track their submissions at `/bookmarks`. Authorization is **role-based**: regular users can only touch their own bookmarks and read their own submissions; only a profile with `role = 'admin'` can write the catalog or review submissions. Middleware, every admin page, and row-level security all enforce this independently — being logged in is never enough.

### Rollout order — follow exactly ⚠️

If the site is already live with the old single-admin setup, do these **in this order**:

1. **Run [`supabase/migration-users.sql`](supabase/migration-users.sql)** in Supabase → SQL Editor. This creates `profiles` + `bookmarks`, backfills a profile for your existing account, and replaces the old "any authenticated user can write" policies with admin-role-only policies.
2. **Make yourself admin**: run the final line of the migration with your real email:
   ```sql
   update public.profiles set role = 'admin' where email = 'YOUR_EMAIL';
   ```
3. **Deploy the new code**: upload/commit the changed files to GitHub; Vercel auto-deploys. Log in at `/admin` and confirm you still get in.
4. **Only now re-enable sign-ups**: Supabase → **Authentication → Sign In / Providers → Email** → turn **"Allow new users to sign up"** back ON.

> 🚨 **Why the order matters**
> - Enabling sign-ups **before step 1** would give any stranger who registers full write access to your catalog (the old policies trust every logged-in user).
> - Deploying the new code **before step 2** locks you out of `/admin` (the new code requires the `admin` role) until you run that one SQL update. Not fatal — just run it and log in again — but avoid the scare.

### Auth settings worth knowing

- **Email confirmation** (Authentication → Providers → Email → "Confirm email"): if **ON**, new users must click a confirmation link before they can log in (the sign-up page tells them to check their inbox). If **OFF**, sign-up logs them in immediately. Either works with this code; ON is safer against spam accounts.
- **Redirect URLs** (Authentication → URL Configuration): set **Site URL** to your production domain (e.g. `https://hackatlas.me`) and add `https://hackatlas.me/auth/callback` (plus your `*.vercel.app` equivalent, and `http://localhost:3000/auth/callback` for local dev) to **Redirect URLs**. Confirmation and password-reset emails link through `/auth/callback`; if the URL is not allow-listed, Supabase falls back to the Site URL and the link will not log the user in.
- **Password reset** works out of the box: `/forgot-password` emails a link that lands on `/reset-password` via the same callback route.
- Supabase's built-in email sender is rate-limited and meant for testing; if sign-ups grow, connect a custom SMTP provider under Authentication → Emails.

## Deploy to Vercel (free)

1. Push this project to a GitHub repository.
2. At [vercel.com](https://vercel.com): **Add New → Project**, import the repo. Framework preset "Next.js" is detected automatically; no build settings to change.
3. Add the two `NEXT_PUBLIC_SUPABASE_*` environment variables (step 6 above) before the first deploy, or add them after and redeploy.
4. Deploy. You get a `*.vercel.app` URL immediately.

## Connect the hackatlas.me domain

1. In Vercel: Project → **Settings → Domains → Add** → enter `hackatlas.me` (and optionally `www.hackatlas.me`, set to redirect to the apex).
2. Vercel shows the DNS records to create. At your registrar (Namecheap), open **Domain List → hackatlas.me → Advanced DNS** and add:
   - **A record** — Host: `@` — Value: `76.76.21.21` (use the exact IP Vercel displays)
   - **CNAME record** — Host: `www` — Value: `cname.vercel-dns.com`
   - Delete any default parking/redirect records that conflict.
3. Wait for DNS to propagate (usually minutes, up to a few hours). Vercel issues the HTTPS certificate automatically.
4. Turn **auto-renew ON** (or set a calendar reminder) before the free student year ends, so the domain isn't lost.

## Using the admin panel

Go to `/admin` and log in with an account whose profile role is `admin` (see rollout above). Regular user accounts are redirected away — the header only shows the Admin link to admins.

- **Dashboard** — counts for tools, categories, pending submissions, featured tools.
- **Tools** — add/edit/delete tools, toggle "featured" (homepage picks). Slug auto-generates from the name if left blank.
- **Categories** — add/edit/delete categories, set icons and sort order.
- **Submissions** — review visitor submissions. **Approve** creates a tool entry from the submission (then polish its difficulty/language/install details under Tools → Edit); **Reject** archives it.

### Adding a tool (the 2-minute version)

Admin → Tools → **+ Add tool** → fill in name, tagline, description, category, difficulty, language, license, GitHub URL, stars, install command, usage example, platforms → save. It appears on the site immediately.

### Refreshing GitHub star counts

Star counts in the seed data are approximate. To sync them from GitHub:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-ref.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key \
npm run refresh-stars
```

Add `GITHUB_TOKEN=...` (a personal access token, no scopes needed) if you hit GitHub API rate limits. Run it manually whenever, or wire it into a monthly GitHub Action later.

## Project structure

```
src/
  app/                  Pages (home, tools, categories, about, disclaimer,
                        submit, login, signup, forgot/reset-password,
                        bookmarks, auth/callback, admin/*, sitemap, robots)
  components/           Header, Footer, ToolCard, filters, auth UI, admin UI
  lib/
    data.ts             Data layer — Supabase when configured, seed data otherwise
    seed-*.json         Bundled catalog (demo mode + seed.sql source)
    supabase/           Browser/server/public clients, env detection
    auth-server.ts      Server-side admin-role check for admin pages
  middleware.ts         Protects /admin routes (login + admin role required)
supabase/
  schema.sql            Tables + row-level-security policies
  migration-users.sql   Profiles/roles, bookmarks, admin-only write policies
  seed.sql              Starter catalog (generated: npm run seed:sql)
scripts/
  seed-to-sql.mjs       Regenerates seed.sql from the JSON catalog
  refresh-stars.mjs     Syncs star counts from the GitHub API
```

## Regenerating the seed SQL

If you edit the JSON catalog in `src/lib/`, regenerate the SQL with:

```bash
npm run seed:sql
```

## Mission Planner & comparisons (flagship)

`/missions` is the differentiator: pick a goal (bug bounty recon, web app
audit, OSINT investigation, network assessment, password audit), enter a
target, skill level and OS, and get a chained step-by-step workflow of
catalog tools — why each step exists, the exact target-filled command,
expected output and tips. Plans export as a `.sh` script or Markdown
checklist, share via URL, tick off as a checklist, and save to the user's
account. Content lives in `src/lib/missions.ts` — add a mission there and
it appears everywhere automatically. `/compare` holds verdict-first tool
comparisons (`src/lib/comparisons.ts`).

**Owner step for account-saved missions:** run
`supabase/migration-missions.sql` once in the Supabase SQL Editor. Until
then the planner still works fully; saves fall back to the visitor's
browser storage and the bookmarks page simply shows no saved missions.

Research behind this feature: `research/overnight-research.md`.

## Intelligence platform (transformation sprint)

- **`/intelligence`** — Intelligence Center: real ecosystem stats, repository
  activity, most-starred (labelled "Trending" only once snapshot history
  proves star growth), project-health distribution with published
  methodology, category distribution with interactive filters, recently
  discovered tools. Data: GitHub public API, server-side, 6h cache
  (`src/lib/github.ts`, `src/lib/intelligence.ts`).
- **Repository Intelligence** on every tool page: stars, forks, open issues,
  language, license, last update, latest release, archived status, creation
  date, maintenance status (Archived / Active ≤30d / Recently Updated 31–90d /
  Steady 91–180d / Low Recent Activity >180d / Unknown — never guessed).
- **`/tool-graph`** — interactive map of 31 tools + 9 category hubs, 52
  curated relationships (pipeline / similar / complementary) plus category and
  shared-language edges; search, filters, zoom/pan, connected-list mobile view.
- **`/missions/learn`** — Mission Maps: 4 beginner learning journeys (Network
  Analysis, OSINT Fundamentals, Blue Team Operations, Web Security
  Fundamentals), 31 steps, knowledge checks, progress tracking (localStorage
  for visitors, Supabase sync for accounts). The planner stays at `/missions`.
- **`/compare`** — verdict comparisons plus a compare-any-tools engine
  (2–3 tools, shareable `?tools=a,b,c` URLs, no declared winners).
- **`/academy`** — Command Academy: 44 searchable command references with
  flag breakdowns, synthetic examples, common mistakes and safety notes.

**Owner steps to activate everything (all optional, site degrades gracefully):**

1. Run the new migrations in Supabase SQL Editor (idempotent, any order):
   `supabase/migration-intelligence.sql` (repository snapshots),
   `supabase/migration-learning.sql` (learning progress).
   (`supabase/migration-missions.sql` from before still applies.)
2. Vercel env vars: `SUPABASE_SERVICE_ROLE_KEY` (server-only, never
   `NEXT_PUBLIC_`) and `CRON_SECRET` so the daily snapshot cron
   (`vercel.json` → `/api/cron/snapshot`, 03:00 UTC) can record star/fork
   history. Trending + activity timelines switch on automatically once
   snapshots accumulate (≥2 snapshots spanning ≥7 days).
3. Optional but recommended: `GITHUB_TOKEN` (no-scope personal access token,
   server-only) raises the GitHub API limit from 60/hr to 5,000/hr.

## License / content note

HackAtlas links to third-party open-source projects; all tool names and repositories belong to their respective owners. Listing a tool is not an endorsement by its authors.
