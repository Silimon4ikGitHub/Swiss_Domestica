# Swiss Domestica — storefront (Phase 4)

Static IT/DE catalogue + quote-request shop (Concept D).  
**Checkout = preventivo only** (no payment, no real email).

Phase 4: data from **Supabase** (EU), hosting on **GitHub Pages**.  
Admin UI = **Phase 5** (not included). Full browser QA = **Phase 6**.

## Local run

```bash
cp js/config.example.js js/config.js   # fill Supabase URL + anon key
cp .env.example .env.local             # for seed only (includes service_role)
npm install
# Apply supabase/migrations/001_phase4_schema.sql in Supabase SQL Editor
npm run seed
npm run serve
```

Open http://127.0.0.1:8765/

Without `js/config.js`, the site can still fall back to `data/*.js` for design viewing; the Phase 4 happy path requires Supabase.

## Owner-editable content (after Phase 5: admin)

Until admin ships, seed sources remain:

| Content | Seed source |
| --- | --- |
| Homepage | `data/home-content.js` → tables `home_*` |
| Products | `data/products.js` → `products` |
| UI chrome IT/DE | `data/i18n.js` (client-side, not CMS yet) |

Re-running `npm run seed` **upserts seed ids only** and does not delete other rows.

## GitHub Pages

1. Repo Settings → Pages → Source: **GitHub Actions**
2. Add repository Secrets:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`  
   (never add `service_role` as a Pages secret)
3. Push to `main` (or run workflow **Deploy GitHub Pages**)
4. Site URL: `https://silimon4ikgithub.github.io/Swiss_Domestica/`

## Security

- Client/Pages: **anon key only** + RLS
- `service_role`: local seed / Phase 5 tooling only — gitignored via `.env.local`
- Anon may `SELECT` catalogue/home and `INSERT` quote requests; no public catalogue writes

## Company facts

Do not invent address/phone. See `OPEN_QUESTIONS.md` / placeholders «da confermare».

## Not in Phase 4

- Admin CRUD (`/admin`) — Phase 5  
- Full desktop/mobile QA pass — Phase 6  
- Product image migration to Supabase Storage (assets/ still used; plan noted in `PHASE4_NEEDS.md`)
