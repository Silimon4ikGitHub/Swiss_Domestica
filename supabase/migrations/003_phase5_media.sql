-- Phase 5 media: product gallery + Storage buckets (public read, auth write)
-- Applied via CI: .github/workflows/db-migrate.yml → supabase db push --remote

-- Product gallery ----------------------------------------------------------------
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  storage_path text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  constraint product_images_path_unique unique (storage_path)
);

create index if not exists product_images_product_sort_idx
  on public.product_images (product_id, sort_order);

alter table public.product_images enable row level security;

drop policy if exists "product_images_public_read" on public.product_images;
create policy "product_images_public_read" on public.product_images
  for select to anon, authenticated using (true);

drop policy if exists "product_images_admin_write" on public.product_images;
create policy "product_images_admin_write" on public.product_images
  for all to authenticated
  using (true) with check (true);

grant select on table public.product_images to anon, authenticated;
grant select, insert, update, delete on table public.product_images to authenticated;

-- Storage buckets ----------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'home-images',
  'home-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage policies: public read; authenticated upload/update/delete --------------
drop policy if exists "product_images_storage_public_read" on storage.objects;
create policy "product_images_storage_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "product_images_storage_admin_insert" on storage.objects;
create policy "product_images_storage_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "product_images_storage_admin_update" on storage.objects;
create policy "product_images_storage_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

drop policy if exists "product_images_storage_admin_delete" on storage.objects;
create policy "product_images_storage_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images');

drop policy if exists "home_images_storage_public_read" on storage.objects;
create policy "home_images_storage_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'home-images');

drop policy if exists "home_images_storage_admin_insert" on storage.objects;
create policy "home_images_storage_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'home-images');

drop policy if exists "home_images_storage_admin_update" on storage.objects;
create policy "home_images_storage_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'home-images')
  with check (bucket_id = 'home-images');

drop policy if exists "home_images_storage_admin_delete" on storage.objects;
create policy "home_images_storage_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'home-images');

comment on table public.product_images is
  'Product gallery in Storage bucket product-images; sort_order 0 = main photo.';
comment on column public.home_hero.image_path is
  'Storage path in home-images bucket (or legacy local assets/ path).';
comment on column public.home_news.image_path is
  'Storage path in home-images bucket (or legacy local assets/ path).';
