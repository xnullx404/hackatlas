# HackAtlas 🗺️

**hackatlas.me** — a global directory of open-source ethical hacking tools curated from GitHub.

Every tool gets a plain-English description, difficulty rating, install command with a copy button, a real usage example, and a link to the official repository. Visitors can search, filter, and submit tools; the owner manages everything from a built-in admin panel.

> ⚠️ Educational and authorized testing only. See `/disclaimer` on the site.

## Stack

- **Next.js 15** (App Router, TypeScript) + **Tailwind CSS** — dark terminal-inspired theme
- **Supabase** — Postgres database + Auth (single admin)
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
2. In the dashboard go to **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `categories`, `tools`, and `submissions` tables with row-level security: public read on the catalog, public insert-only on submissions, full access for authenticated admins.
3. Run [`supabase/seed.sql`](supabase/seed.sql) the same way to load the starter catalog (9 categories, 31 tools). Safe to re-run — it upserts on slug.
4. Create your admin login: **Authentication → Users → Add user** — your email + a strong password. Then go to **Authentication → Providers → Email** and **disable public sign-ups** (this is a single-admin site; anyone who can sign up would get admin write access).
5. Get your keys: **Project Settings → API** — copy the **Project URL** and the **anon public** key.
6. Set the environment variables (see `.env.example`):
   - Locally: create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - On Vercel: Project → Settings → Environment Variables, same two names.
7. Restart / redeploy. Visit `/admin`, log in, and you're in.

The `SUPABASE_SERVICE_ROLE_KEY` (same API settings page) is only needed for the optional star-refresh script. Never expose it in the browser or commit it.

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

Go to `/admin` and log in with the Supabase user you created.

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
                        submit, admin/*, sitemap, robots)
  components/           Header, Footer, ToolCard, filters, admin UI
  lib/
    data.ts             Data layer — Supabase when configured, seed data otherwise
    seed-*.json         Bundled catalog (demo mode + seed.sql source)
    supabase/           Browser/server clients, env detection
  middleware.ts         Protects /admin routes (Supabase Auth)
supabase/
  schema.sql            Tables + row-level-security policies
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

## License / content note

HackAtlas links to third-party open-source projects; all tool names and repositories belong to their respective owners. Listing a tool is not an endorsement by its authors.
