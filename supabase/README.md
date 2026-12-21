# Supabase

Migrations live in `migrations/`. On this repo they are applied automatically by GitHub Actions (`.github/workflows/db-migrate.yml`) when those files change on `main`.

### One-time secrets for CI

Repository → Settings → Secrets and variables → Actions:

- `SUPABASE_PROJECT_ID`
- `SUPABASE_ACCESS_TOKEN`
- `SUPABASE_DB_PASSWORD`

Then either merge a new migration to `main` or run **Apply Supabase migrations** manually.

### Local (optional)

```bash
npx supabase login
npx supabase link --project-ref <PROJECT_ID>
npx supabase db push
```

Prefer CI for production so the agent and you share the same apply path.

[Supabase local development guide](https://supabase.com/docs/guides/local-development)
