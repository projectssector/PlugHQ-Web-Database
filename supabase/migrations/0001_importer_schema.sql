-- Plug HQ 1688 importer schema
-- Run in Supabase SQL Editor before 0002_storage_and_rls.sql

create extension if not exists pgcrypto;

do $$ begin
  create type admin_role as enum ('owner', 'staff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type listing_status as enum ('PAST_ORDER_SOLD', 'IN_TRANSIT', 'AVAILABLE_TO_ORDER');
exception when duplicate_object then null; end $$;

do $$ begin
  create type import_source as enum ('MANUAL_CAMERA', 'HYBRID_1688');
exception when duplicate_object then null; end $$;

do $$ begin
  create type request_status as enum ('NEW', 'QUOTED', 'ORDERED', 'COMPLETED', 'DECLINED');
exception when duplicate_object then null; end $$;

do $$ begin
  create type import_job_status as enum ('DRAFT', 'PUBLISHED', 'FAILED', 'ARCHIVED');
exception when duplicate_object then null; end $$;

create table if not exists authorized_admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  role admin_role not null default 'staff',
  display_name text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function enforce_max_10_admins()
returns trigger
language plpgsql
as $$
begin
  if (select count(*) from authorized_admins where is_active = true) > 10 then
    raise exception 'Maximum of 10 active admin accounts allowed.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_max_10_admins on authorized_admins;
create trigger trg_enforce_max_10_admins
after insert or update on authorized_admins
for each row execute function enforce_max_10_admins();

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  category text not null default 'Accessories',
  status listing_status not null default 'AVAILABLE_TO_ORDER',
  source import_source not null default 'MANUAL_CAMERA',
  source_1688_url text,
  source_offer_id text,
  raw_imported_data jsonb,
  item_price_ghs numeric(10,2) not null default 0,
  shipping_and_margin_ghs numeric(10,2) not null default 0,
  local_delivery_ghs numeric(10,2) not null default 0,
  total_display_ghs numeric(10,2) generated always as
    (item_price_ghs + shipping_and_margin_ghs + local_delivery_ghs) stored,
  specifications jsonb not null default '[]'::jsonb,
  location text not null default 'Accra, Ghana',
  delivered_on text not null default 'Ready to order',
  estimated_weight_kg numeric(8,3),
  internal_notes text,
  is_published boolean not null default false,
  created_by uuid references authorized_admins(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists products_source_offer_id_uidx
  on products(source_offer_id) where source_offer_id is not null;

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  storage_path text not null,
  public_url text,
  source_url text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists import_jobs (
  id uuid primary key default gen_random_uuid(),
  source_url text not null,
  source_offer_id text,
  status import_job_status not null default 'DRAFT',
  title_original text,
  title_en text,
  description_original text,
  description_en text,
  specs_original jsonb not null default '[]'::jsonb,
  specs_en jsonb not null default '[]'::jsonb,
  price_tiers jsonb not null default '[]'::jsonb,
  raw_payload jsonb not null default '{}'::jsonb,
  translation_status text not null default 'pending',
  translation_provider text,
  error_message text,
  draft_product_id uuid references products(id) on delete set null,
  published_product_id uuid references products(id) on delete set null,
  created_by uuid references authorized_admins(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists import_jobs_status_idx on import_jobs(status, created_at desc);
create index if not exists import_jobs_offer_idx on import_jobs(source_offer_id);

create table if not exists import_job_images (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references import_jobs(id) on delete cascade,
  source_url text not null,
  storage_path text,
  public_url text,
  sort_order integer not null default 0,
  selected boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists customer_requests (
  id uuid primary key default gen_random_uuid(),
  request_code text unique,
  customer_name text not null,
  channel text not null,
  contact text not null,
  item_description text not null,
  reference_link text,
  delivery_location text,
  status request_status not null default 'NEW',
  quoted_item_ghs numeric(10,2),
  quoted_shipping_margin_ghs numeric(10,2),
  quoted_delivery_ghs numeric(10,2),
  quoted_total_ghs numeric(10,2),
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_products_updated_at on products;
create trigger set_products_updated_at before update on products
for each row execute function set_updated_at();

drop trigger if exists set_import_jobs_updated_at on import_jobs;
create trigger set_import_jobs_updated_at before update on import_jobs
for each row execute function set_updated_at();

drop trigger if exists set_customer_requests_updated_at on customer_requests;
create trigger set_customer_requests_updated_at before update on customer_requests
for each row execute function set_updated_at();
