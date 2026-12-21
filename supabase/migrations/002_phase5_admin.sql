-- Swiss Domestica Phase 5 — authenticated admin policies
-- Apply in Supabase SQL Editor after creating at least one Auth user
-- (Authentication → Users → Add user). Any authenticated session is treated
-- as admin for this demo — do not invite public sign-ups.

-- Catalogue / home: authenticated write --------------------------------------
drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all to authenticated
  using (true) with check (true);

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
  for all to authenticated
  using (true) with check (true);

drop policy if exists "home_hero_admin_write" on public.home_hero;
create policy "home_hero_admin_write" on public.home_hero
  for all to authenticated
  using (true) with check (true);

drop policy if exists "home_featured_admin_write" on public.home_featured;
create policy "home_featured_admin_write" on public.home_featured
  for all to authenticated
  using (true) with check (true);

drop policy if exists "home_offers_admin_write" on public.home_offers;
create policy "home_offers_admin_write" on public.home_offers
  for all to authenticated
  using (true) with check (true);

drop policy if exists "home_news_admin_write" on public.home_news;
create policy "home_news_admin_write" on public.home_news
  for all to authenticated
  using (true) with check (true);

-- Quotes: admin read only (storefront still inserts as anon) -----------------
drop policy if exists "quote_requests_admin_read" on public.quote_requests;
create policy "quote_requests_admin_read" on public.quote_requests
  for select to authenticated using (true);

drop policy if exists "quote_items_admin_read" on public.quote_request_items;
create policy "quote_items_admin_read" on public.quote_request_items
  for select to authenticated using (true);

-- Privileges -----------------------------------------------------------------
grant select, insert, update, delete on table public.categories to authenticated;
grant select, insert, update, delete on table public.products to authenticated;
grant select, insert, update, delete on table public.home_hero to authenticated;
grant select, insert, update, delete on table public.home_featured to authenticated;
grant select, insert, update, delete on table public.home_offers to authenticated;
grant select, insert, update, delete on table public.home_news to authenticated;
grant select on table public.quote_requests to authenticated;
grant select on table public.quote_request_items to authenticated;
