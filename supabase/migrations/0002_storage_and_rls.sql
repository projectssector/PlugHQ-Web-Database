-- Plug HQ storage + RLS policies
-- Run after 0001_importer_schema.sql

-- Storage bucket (public read for storefront; writes via service role/API)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = excluded.public;

alter table authorized_admins enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table import_jobs enable row level security;
alter table import_job_images enable row level security;
alter table customer_requests enable row level security;

-- Public storefront reads only published products/images
drop policy if exists "public read published products" on products;
create policy "public read published products"
on products for select
using (is_published = true);

drop policy if exists "public read published product images" on product_images;
create policy "public read published product images"
on product_images for select
using (
  exists (
    select 1 from products p
    where p.id = product_images.product_id and p.is_published = true
  )
);

-- Admin read/write policies based on authorized_admins email matching JWT email.
-- Service role bypasses RLS and is used by server routes for ingest/publish.
drop policy if exists "admins manage authorized_admins" on authorized_admins;
create policy "admins manage authorized_admins"
on authorized_admins for all
using (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
))
with check (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
));

drop policy if exists "admins manage products" on products;
create policy "admins manage products"
on products for all
using (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
))
with check (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
));

drop policy if exists "admins manage product_images" on product_images;
create policy "admins manage product_images"
on product_images for all
using (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
))
with check (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
));

drop policy if exists "admins manage import_jobs" on import_jobs;
create policy "admins manage import_jobs"
on import_jobs for all
using (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
))
with check (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
));

drop policy if exists "admins manage import_job_images" on import_job_images;
create policy "admins manage import_job_images"
on import_job_images for all
using (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
))
with check (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
));

drop policy if exists "admins manage customer_requests" on customer_requests;
create policy "admins manage customer_requests"
on customer_requests for all
using (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
))
with check (exists (
  select 1 from authorized_admins a
  where a.email = auth.jwt() ->> 'email' and a.is_active = true
));

-- Storage policies: public read, admin-authenticated write; service role bypasses RLS.
drop policy if exists "public read product images" on storage.objects;
create policy "public read product images"
on storage.objects for select
using (bucket_id = 'product-images');

drop policy if exists "admins write product images" on storage.objects;
create policy "admins write product images"
on storage.objects for all
using (
  bucket_id = 'product-images' and exists (
    select 1 from authorized_admins a
    where a.email = auth.jwt() ->> 'email' and a.is_active = true
  )
)
with check (
  bucket_id = 'product-images' and exists (
    select 1 from authorized_admins a
    where a.email = auth.jwt() ->> 'email' and a.is_active = true
  )
);
