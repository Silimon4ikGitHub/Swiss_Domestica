-- Swiss Domestica Phase 4 schema (Supabase / Postgres)
-- Region: EU (Frankfurt). Apply once in SQL Editor or via CLI.

create extension if not exists "pgcrypto";

-- Categories -----------------------------------------------------------------
create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  sort_order int not null default 0,
  name_it text not null,
  name_de text not null,
  filter_attr_key text,
  filter_attr_label_it text,
  filter_attr_label_de text,
  created_at timestamptz not null default now()
);

-- Products -------------------------------------------------------------------
create table if not exists public.products (
  id text primary key,
  category_id text not null references public.categories (id) on delete restrict,
  brand text not null,
  model text not null,
  name_it text not null,
  name_de text not null,
  short_it text not null default '',
  short_de text not null default '',
  price_chf numeric(12, 2) not null,
  featured boolean not null default false,
  offer boolean not null default false,
  available boolean not null default true,
  illustration_key text,
  image_path text,
  source_url text,
  filter jsonb not null default '{}'::jsonb,
  specs jsonb not null default '{"it":[],"de":[]}'::jsonb,
  sort_order int not null default 0,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_featured_idx on public.products (featured) where featured;
create index if not exists products_offer_idx on public.products (offer) where offer;

-- Home modules ---------------------------------------------------------------
create table if not exists public.home_hero (
  id int primary key default 1 check (id = 1),
  title_it text not null,
  title_de text not null,
  lead_it text not null,
  lead_de text not null,
  cta_it text not null,
  cta_de text not null,
  image_path text,
  updated_at timestamptz not null default now()
);

create table if not exists public.home_featured (
  product_id text primary key references public.products (id) on delete cascade,
  sort_order int not null default 0
);

create table if not exists public.home_offers (
  product_id text primary key references public.products (id) on delete cascade,
  sort_order int not null default 0
);

create table if not exists public.home_news (
  id text primary key,
  sort_order int not null default 0,
  title_it text not null,
  title_de text not null,
  summary_it text not null,
  summary_de text not null,
  body_it text not null,
  body_de text not null,
  image_path text,
  updated_at timestamptz not null default now()
);

-- Quote requests -------------------------------------------------------------
create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  lang text not null check (lang in ('it', 'de')),
  name text not null,
  email text not null,
  phone text not null,
  locality text not null,
  preferred_contact text,
  message text,
  consent boolean not null default false,
  demo_ref text not null,
  total_chf_snapshot numeric(12, 2) not null default 0
);

create table if not exists public.quote_request_items (
  id bigserial primary key,
  request_id uuid not null references public.quote_requests (id) on delete cascade,
  product_id text references public.products (id) on delete set null,
  qty int not null check (qty > 0),
  unit_price_chf_snapshot numeric(12, 2) not null,
  name_snapshot text not null
);

create index if not exists quote_requests_created_idx on public.quote_requests (created_at desc);

-- RLS ------------------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.home_hero enable row level security;
alter table public.home_featured enable row level security;
alter table public.home_offers enable row level security;
alter table public.home_news enable row level security;
alter table public.quote_requests enable row level security;
alter table public.quote_request_items enable row level security;

-- Public read for storefront
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories for select to anon, authenticated using (true);

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products for select to anon, authenticated using (true);

drop policy if exists "home_hero_public_read" on public.home_hero;
create policy "home_hero_public_read" on public.home_hero for select to anon, authenticated using (true);

drop policy if exists "home_featured_public_read" on public.home_featured;
create policy "home_featured_public_read" on public.home_featured for select to anon, authenticated using (true);

drop policy if exists "home_offers_public_read" on public.home_offers;
create policy "home_offers_public_read" on public.home_offers for select to anon, authenticated using (true);

drop policy if exists "home_news_public_read" on public.home_news;
create policy "home_news_public_read" on public.home_news for select to anon, authenticated using (true);

-- Anon may create quote requests + line items (no update/delete)
drop policy if exists "quote_requests_anon_insert" on public.quote_requests;
create policy "quote_requests_anon_insert" on public.quote_requests
  for insert to anon, authenticated with check (consent = true);

drop policy if exists "quote_items_anon_insert" on public.quote_request_items;
create policy "quote_items_anon_insert" on public.quote_request_items
  for insert to anon, authenticated with check (true);

-- Phase 5 will add authenticated admin write policies for catalogue/home
-- and authenticated SELECT on quote_requests for the owner.

comment on table public.products is 'Demo CHF prices are fictional; not real Swiss Domestica offers.';
comment on table public.quote_requests is 'Demo quote requests — no email is sent from the storefront.';

-- Expose tables to Data API roles (required depending on project Data API settings)
grant usage on schema public to anon, authenticated;
grant select on table public.categories to anon, authenticated;
grant select on table public.products to anon, authenticated;
grant select on table public.home_hero to anon, authenticated;
grant select on table public.home_featured to anon, authenticated;
grant select on table public.home_offers to anon, authenticated;
grant select on table public.home_news to anon, authenticated;
grant insert on table public.quote_requests to anon, authenticated;
grant insert on table public.quote_request_items to anon, authenticated;
grant usage, select on sequence public.quote_request_items_id_seq to anon, authenticated;
