# Phase 5 — owner steps

Admin: `/admin/` (local `http://127.0.0.1:8765/admin/`, Pages `…/Swiss_Domestica/admin/`).

## Auth user (once)

Supabase → **Authentication → Users → Add user** (email + password).  
No public sign-up — any authenticated user can write admin data.

## Migrations (CI, preferred)

Do **not** paste SQL in the Editor unless CI secrets are missing.

1. Ensure GitHub Actions secrets for **Apply Supabase migrations**:
   - `SUPABASE_PROJECT_ID` = `mcymbfbtaowdcesegasb`
   - `SUPABASE_ACCESS_TOKEN`
   - `SUPABASE_DB_PASSWORD`
2. Merge PRs that add files under `supabase/migrations/` → workflow runs `supabase db push --yes --remote`
3. Or: Actions → **Apply Supabase migrations** → Run workflow

Relevant files:

| File | Purpose |
| --- | --- |
| `001_phase4_schema.sql` | Catalogue + quotes |
| `002_phase5_admin.sql` | Authenticated admin RLS |
| `003_phase5_media.sql` | `product_images` + Storage buckets/policies |
| `004_phase5_quote_status.sql` | Quote `status` + internal notes |

## Media / Storage

| Bucket | Use |
| --- | --- |
| `product-images` | Product gallery (public read, auth write) |
| `home-images` | Hero + news images (public read, auth write) |

- **Main product photo** = lowest `sort_order` (first in gallery; ↑/↓ to reorder)
- Max 10 photos / product; JPG/PNG/WebP; ~5 MB
- Delete removes DB row **and** Storage object
- `illustration_key` remains fallback when gallery empty
- Featured / offers tiles use the product’s main photo
- Demo choice: **public URLs** (not signed) for simpler static Pages storefront

## Local

```bash
cp js/config.example.js js/config.js
npm run serve
```

Optional e2e with uploads: `SD_ADMIN_EMAIL=… SD_ADMIN_PASSWORD=… npm run test:route`

## Security

- Pages / client: publishable/anon key only  
- Never put `service_role` in Pages or `js/config.js`  
- Anon: no Storage upload  
