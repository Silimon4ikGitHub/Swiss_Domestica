# Swiss Domestica — storefront + admin

Static IT/DE catalogue + quote-request shop (Concept D).  
**Checkout = preventivo only** (no payment, no real email).

- **Phase 4:** data from **Supabase** (EU), hosting on **GitHub Pages**  
- **Phase 5:** `/admin` with **Supabase Auth** (CRUD catalogue/home + quote inbox)  
- **Phase 6:** full browser QA (not started)

Live: https://silimon4ikgithub.github.io/Swiss_Domestica/

## Local run

```bash
cp js/config.example.js js/config.js   # fill Supabase URL + anon key
cp .env.example .env.local             # for seed only (includes service_role)
npm install
# Apply supabase/migrations/001_phase4_schema.sql (+ 002_phase5_admin.sql) in SQL Editor
npm run seed
npm run serve
```

- Storefront: http://127.0.0.1:8765/  
- Admin: http://127.0.0.1:8765/admin/  

Without `js/config.js`, the storefront can fall back to `data/*.js` for design viewing.

## Admin (Phase 5)

See **`PHASE5_NEEDS.md`**: run `002_phase5_admin.sql`, create one Auth user in the dashboard, sign in at `/admin/`.

| Area | Capabilities |
| --- | --- |
| Prodotti | create / edit / delete |
| Categorie | create / edit / delete |
| Home | hero IT/DE, featured & offers lists, news CRUD |
| Preventivi | read-only inbox + line items |

## GitHub Pages

1. Settings → Pages → Source: **GitHub Actions**  
2. Secrets: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (never `service_role`)  
3. Push to `main` or re-run **Deploy GitHub Pages**  
4. Admin URL: `https://silimon4ikgithub.github.io/Swiss_Domestica/admin/`

## Supabase migrations (automated)

Workflow: `.github/workflows/db-migrate.yml`  
Triggers on push to `main` when `supabase/migrations/**` changes, or via **Actions → Apply Supabase migrations → Run workflow**.

Add these **Actions** secrets (separate from Pages):

| Secret | Where to get it |
| --- | --- |
| `SUPABASE_PROJECT_ID` | Project ref, e.g. `mcymbfbtaowdcesegasb` (from Project Settings → General) |
| `SUPABASE_ACCESS_TOKEN` | [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens) |
| `SUPABASE_DB_PASSWORD` | Project Settings → Database → Database password |

Do **not** put `service_role` in this workflow.  
If a migration was already applied in the SQL Editor, the first CI run may re-apply idempotent SQL; if CLI history is out of sync, use `supabase migration repair` once.

## Security

- Client/Pages: **anon key only** + RLS  
- `service_role`: local seed only (`.env.local`, gitignored)  
- Anon: `SELECT` catalogue/home, `INSERT` quotes  
- Authenticated (admin): write catalogue/home, `SELECT` quotes  

## Company facts

Do not invent address/phone. See `OPEN_QUESTIONS.md`.

## Not in this phase

- Full desktop/mobile QA pass — Phase 6  
- Product image migration to Supabase Storage (assets/ still used)
