# Phase 5 — owner steps (one-time)

Admin lives at `/admin/` (local: `http://127.0.0.1:8765/admin/`, Pages: `…/Swiss_Domestica/admin/`).

## 1. SQL policies

In Supabase → SQL Editor, run:

`supabase/migrations/002_phase5_admin.sql`

## 2. Create the owner Auth user

Supabase → **Authentication → Users → Add user**

- Email + password (you choose)
- Confirm email if the project requires it (or disable “Confirm email” for demo)

There is **no public sign-up** on the site. Any authenticated user gets admin write access — create only your account.

## 3. Open admin

1. Ensure `js/config.js` has the same publishable URL/key as Pages secrets  
2. `npm run serve` → open `/admin/`  
3. Sign in with that email/password  

## Security notes

- Client still uses **anon/publishable** key only  
- Writes are gated by Supabase Auth session + RLS (`authenticated`)  
- Do **not** put `service_role` in Pages or `js/config.js`  
- Quotes remain insert-only for anon; admin can **read** them
