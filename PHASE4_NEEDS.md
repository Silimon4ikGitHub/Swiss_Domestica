# Phase 4 — what still needs you

## 1. Supabase project (required)

Project ref in use: `mcymbfbtaowdcesegasb` (EU). Local `js/config.js` / `.env.local` can hold URL + publishable key (gitignored).

**Still blocked until schema is applied** — tables are not created yet (`PGRST205`).

### Fast path (Dashboard)
1. Open SQL Editor for the project  
2. Paste & run `supabase/migrations/001_phase4_schema.sql` ✅ (done)  
3. Paste & run `supabase/seed.sql` (catalogue + home upserts)  
4. Confirm rows under Table Editor → `products` (~15)

### CLI path (agent / your machine)
1. Create a **scoped** personal access token: https://supabase.com/dashboard/account/tokens  
2. Add to Cursor App Secrets as `SUPABASE_ACCESS_TOKEN` (+ `SUPABASE_SERVICE_ROLE_KEY` for seed)  
   https://cursor.com/dashboard/apps/security/secrets  
3. Then: `supabase link --project-ref mcymbfbtaowdcesegasb` → `supabase db push` → `npm run seed`

Also keep in App Secrets:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (publishable key)  
`service_role` → **only** for local seed (never in git / never in Pages).

## 2. Seed once

```bash
cp .env.example .env.local   # fill URL + service_role (+ anon optional)
npm install
npm run seed
```

## 3. GitHub Pages secrets

Repo → Settings → Secrets and variables → Actions:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

Settings → Pages → Build: **GitHub Actions**.

## 4. Storage (optional later)

Today product/home images stay under `assets/`.  
Later: public bucket `product-images` + update `products.image_path` / `home_hero.image_path`.

## Do not start yet

- Phase 5 admin  
- Phase 6 QA suite  
until you write **«ПОГОДЖУЮ ФАЗУ 4»**.
