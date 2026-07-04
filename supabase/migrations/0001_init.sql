-- ============================================================================
-- Snack Manufacturing Business Management System
-- Initial schema migration
-- Run this in Supabase SQL Editor (or via `supabase db push`)
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------------------
create type weight_unit as enum ('KG', 'GM');
create type product_status as enum ('ACTIVE', 'INACTIVE');
create type expense_category as enum (
  'OIL', 'GAS', 'FLOUR', 'SALARY', 'ELECTRICITY',
  'TRANSPORT', 'MAINTENANCE', 'PACKAGING', 'HOUSEHOLD', 'OTHER'
);
create type payment_method as enum ('CASH', 'UPI', 'BANK_TRANSFER', 'CARD', 'CHEQUE', 'OTHER');
create type production_shift as enum ('MORNING', 'AFTERNOON', 'EVENING', 'NIGHT');

-- ----------------------------------------------------------------------------
-- PRODUCTS
-- Weight is stored in GRAMS (integer) regardless of the unit the user chose,
-- so all math (totals, charts) is unit-safe. display_unit remembers what the
-- user picked so the form pre-fills nicely on edit.
-- ----------------------------------------------------------------------------
create table products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  wholesale_price numeric(12, 2) not null check (wholesale_price >= 0),
  weight_grams integer not null check (weight_grams > 0),
  display_unit weight_unit not null default 'GM',
  description text,
  status product_status not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create unique index products_name_unique_idx on products (lower(name));
create index products_status_idx on products (status);
create index products_created_at_idx on products (created_at desc);

-- ----------------------------------------------------------------------------
-- SHOPS / CUSTOMERS
-- ----------------------------------------------------------------------------
create table shops (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  owner_name text,
  phone text not null,
  alternate_phone text,
  address text not null,
  city text,
  state text,
  pincode text,
  google_maps_link text,
  gst_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create index shops_name_idx on shops using gin (to_tsvector('simple', name));
create index shops_phone_idx on shops (phone);
create index shops_city_idx on shops (city);
create index shops_created_at_idx on shops (created_at desc);

-- ----------------------------------------------------------------------------
-- EXPENSES
-- ----------------------------------------------------------------------------
create table expenses (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  category expense_category not null default 'OTHER',
  amount numeric(12, 2) not null check (amount > 0),
  expense_date date not null default current_date,
  payment_method payment_method not null default 'CASH',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create index expenses_date_idx on expenses (expense_date desc);
create index expenses_category_idx on expenses (category);
create index expenses_month_idx on expenses (date_trunc('month', expense_date::timestamp));

-- ----------------------------------------------------------------------------
-- PRODUCTION
-- quantity_grams is the normalized value (always grams) used for all
-- aggregation/analytics. display_unit + display_quantity retain exactly
-- what the user typed (e.g. "5 KG" or "500 GM") for a faithful display.
-- ----------------------------------------------------------------------------
create table production (
  id uuid primary key default uuid_generate_v4(),
  production_date date not null default current_date,
  product_id uuid not null references products(id) on delete restrict,
  quantity_grams integer not null check (quantity_grams > 0),
  display_unit weight_unit not null default 'KG',
  display_quantity numeric(12, 3) not null,
  shift production_shift,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create index production_date_idx on production (production_date desc);
create index production_product_idx on production (product_id);
create index production_month_idx on production (date_trunc('month', production_date::timestamp));

-- ----------------------------------------------------------------------------
-- updated_at auto-touch trigger (shared across tables)
-- ----------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger products_set_updated_at before update on products
  for each row execute function set_updated_at();
create trigger shops_set_updated_at before update on shops
  for each row execute function set_updated_at();
create trigger expenses_set_updated_at before update on expenses
  for each row execute function set_updated_at();
create trigger production_set_updated_at before update on production
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- This is an in-house tool: every authenticated (logged-in) user is treated
-- equally — no per-user roles. Access is controlled by *who has an account*
-- (i.e. who you invite via Supabase Auth), not by role inside the app.
-- ----------------------------------------------------------------------------
alter table products enable row level security;
alter table shops enable row level security;
alter table expenses enable row level security;
alter table production enable row level security;

create policy "Authenticated users can read products" on products
  for select to authenticated using (true);
create policy "Authenticated users can insert products" on products
  for insert to authenticated with check (true);
create policy "Authenticated users can update products" on products
  for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete products" on products
  for delete to authenticated using (true);

create policy "Authenticated users can read shops" on shops
  for select to authenticated using (true);
create policy "Authenticated users can insert shops" on shops
  for insert to authenticated with check (true);
create policy "Authenticated users can update shops" on shops
  for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete shops" on shops
  for delete to authenticated using (true);

create policy "Authenticated users can read expenses" on expenses
  for select to authenticated using (true);
create policy "Authenticated users can insert expenses" on expenses
  for insert to authenticated with check (true);
create policy "Authenticated users can update expenses" on expenses
  for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete expenses" on expenses
  for delete to authenticated using (true);

create policy "Authenticated users can read production" on production
  for select to authenticated using (true);
create policy "Authenticated users can insert production" on production
  for insert to authenticated with check (true);
create policy "Authenticated users can update production" on production
  for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete production" on production
  for delete to authenticated using (true);

-- ----------------------------------------------------------------------------
-- Dashboard helper view: production joined with product name + value
-- ----------------------------------------------------------------------------
create view production_with_value as
select
  p.id,
  p.production_date,
  p.product_id,
  pr.name as product_name,
  p.quantity_grams,
  p.display_unit,
  p.display_quantity,
  p.shift,
  p.notes,
  p.created_at,
  (p.quantity_grams::numeric / pr.weight_grams::numeric) * pr.wholesale_price as production_value
from production p
join products pr on pr.id = p.product_id;

-- ============================================================================
-- SIGN-UP LOCK-DOWN (important for an in-house tool)
-- Supabase Auth by default lets anyone with the anon key sign up.
-- Go to: Supabase Dashboard -> Authentication -> Providers -> Email
-- and turn OFF "Allow new users to sign up".
-- Then invite family/staff members manually via:
-- Authentication -> Users -> Add User (or "Invite" to send them a magic link).
-- That's the "email list" control Jay mentioned — managed entirely from
-- the Supabase dashboard, no extra code needed.
-- ============================================================================
