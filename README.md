# Swiss Domestica — storefront + admin

Static IT/DE catalogue + quote-request shop (Concept D).  
**Checkout = preventivo only** (no payment, no real email).

- **Phase 4:** Supabase (EU) + GitHub Pages  
- **Phase 5:** `/admin` + Auth + **Storage media** (product gallery, home images)  
- **Phase 6:** full browser QA (not started)

Live: https://silimon4ikgithub.github.io/Swiss_Domestica/

## Local run

```bash
cp js/config.example.js js/config.js   # fill Supabase URL + anon key
cp .env.example .env.local             # seed only (service_role)
npm install
npm run seed                           # after migrations applied
npm run serve
```

- Storefront: http://127.0.0.1:8765/  
- Admin: http://127.0.0.1:8765/admin/  

## Admin + media

See **`PHASE5_NEEDS.md`**.

| Area | Capabilities |
| --- | --- |
| Prodotti | CRUD + gallery (upload / reorder / delete in Storage) |
| Categorie | CRUD |
| Home | hero + news image upload; featured/offers = product main photo |
| Preventivi | Active/Tutti inbox, status workflow, internal notes |

**Main photo** = first gallery item (`sort_order` ascending).  
Buckets: `product-images`, `home-images` (public read for demo; authenticated write only).

## Migrations (CI)

`.github/workflows/db-migrate.yml` → `supabase db push --yes --remote` on push to `main` when `supabase/migrations/**` changes.

Actions secrets: `SUPABASE_PROJECT_ID`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`.

## GitHub Pages

Secrets: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (never `service_role`).  
Admin: https://silimon4ikgithub.github.io/Swiss_Domestica/admin/

## Security

- Client/Pages: **anon key only** + RLS  
- Anon: catalogue/home read, quote insert; **no** Storage upload  
- Authenticated: catalogue/home write, quote read + status update, quote notes, Storage write  

## Not in this phase

- Full desktop/mobile QA — Phase 6  
