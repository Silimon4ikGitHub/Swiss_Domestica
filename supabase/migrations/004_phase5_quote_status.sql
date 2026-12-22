-- Phase 5 follow-up: quote status workflow + internal admin notes.
-- Existing demo quotes stay status NULL (visible only in Tutti).
-- New inserts are forced to status = active. No mass backfill.

alter table public.quote_requests
  add column if not exists status text;

alter table public.quote_requests
  drop constraint if exists quote_requests_status_check;

alter table public.quote_requests
  add constraint quote_requests_status_check
  check (
    status is null
    or status in ('active', 'done_paid', 'done_unpaid', 'cancelled')
  );

create index if not exists quote_requests_status_idx
  on public.quote_requests (status);

create or replace function public.quote_requests_force_active_on_insert()
returns trigger
language plpgsql
as $$
begin
  new.status := 'active';
  return new;
end;
$$;

drop trigger if exists quote_requests_force_active_on_insert on public.quote_requests;
create trigger quote_requests_force_active_on_insert
  before insert on public.quote_requests
  for each row
  execute procedure public.quote_requests_force_active_on_insert();

revoke all on function public.quote_requests_force_active_on_insert() from public;

-- Recreate insert policy: storefront still inserts only; new rows must be active.
drop policy if exists "quote_requests_anon_insert" on public.quote_requests;
create policy "quote_requests_anon_insert" on public.quote_requests
  for insert to anon, authenticated
  with check (consent = true and status = 'active');

drop policy if exists "quote_requests_admin_update" on public.quote_requests;
create policy "quote_requests_admin_update" on public.quote_requests
  for update to authenticated
  using (true)
  with check (status in ('active', 'done_paid', 'done_unpaid', 'cancelled'));

grant update (status) on table public.quote_requests to authenticated;

create table if not exists public.quote_request_notes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.quote_requests (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  constraint quote_request_notes_body_check check (length(trim(body)) > 0)
);

create index if not exists quote_request_notes_request_idx
  on public.quote_request_notes (request_id, created_at);

alter table public.quote_request_notes enable row level security;

drop policy if exists "quote_notes_admin_read" on public.quote_request_notes;
create policy "quote_notes_admin_read" on public.quote_request_notes
  for select to authenticated
  using (true);

drop policy if exists "quote_notes_admin_insert" on public.quote_request_notes;
create policy "quote_notes_admin_insert" on public.quote_request_notes
  for insert to authenticated
  with check (length(trim(body)) > 0);

grant select, insert on table public.quote_request_notes to authenticated;

comment on column public.quote_requests.status is
  'Admin workflow: active, done_paid, done_unpaid, cancelled. NULL = legacy demo quote without status.';
comment on table public.quote_request_notes is
  'Internal admin notes for quote requests. Not visible on the storefront.';
