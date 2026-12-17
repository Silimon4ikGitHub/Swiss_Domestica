# Phase 4 — what still needs you

## 1. Supabase project (required)

1. Create a Free project at https://supabase.com — region **Frankfurt (eu-central-1)**
2. SQL Editor → paste & run `supabase/migrations/001_phase4_schema.sql`
3. Project Settings → API → copy:
   - Project URL → `SUPABASE_URL`
   - `anon` `public` key → `SUPABASE_ANON_KEY`
   - `service_role` key → **only** for local seed (never in git / never in Pages)

Also add the same three values in Cursor **Apps > App Secrets**  
https://cursor.com/dashboard/apps/security/secrets  
(so tooling can pick them up later; this VM never sees the values in chat).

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
