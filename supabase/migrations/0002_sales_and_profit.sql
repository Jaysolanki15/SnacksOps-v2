-- ============================================================================
-- Migration 2: Sales (Billing) module + Product profit margin range
-- Run this AFTER 0001_init.sql, in Supabase SQL Editor.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- PRODUCTS: add estimated profit margin range (e.g. 40% - 50%)
-- Stored as plain percentages. Raw material cost swings in food business,
-- so this is a range, not a fixed number.
-- ----------------------------------------------------------------------------
alter table products
  add column profit_margin_min numeric(5, 2) not null default 0 check (profit_margin_min >= 0 and profit_margin_min <= 100),
  add column profit_margin_max numeric(5, 2) not null default 0 check (profit_margin_max >= 0 and profit_margin_max <= 100),
  add constraint profit_margin_range_valid check (profit_margin_max >= profit_margin_min);

-- ----------------------------------------------------------------------------
-- SALES (bill header) — one row per bill/invoice for a shop on a date
-- ----------------------------------------------------------------------------
create table sales (
  id uuid primary key default uuid_generate_v4(),
  sale_date date not null default current_date,
  shop_id uuid not null references shops(id) on delete restrict,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create index sales_date_idx on sales (sale_date desc);
create index sales_shop_idx on sales (shop_id);
create index sales_month_idx on sales (date_trunc('month', sale_date::timestamp));

create trigger sales_set_updated_at before update on sales
  for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- SALE ITEMS (bill line items) — one row per product sold within a bill.
-- Quantity is entered in PACKETS. packet_weight_grams defaults to 200 (the
-- common pack size here) but can be overridden per line for products sold
-- in a different packet size. unit_price is captured at time of sale so
-- historical bills stay accurate even if the product's price later changes.
-- ----------------------------------------------------------------------------
create table sale_items (
  id uuid primary key default uuid_generate_v4(),
  sale_id uuid not null references sales(id) on delete cascade,
  product_id uuid not null references products(id) on delete restrict,
  packets integer not null check (packets > 0),
  packet_weight_grams integer not null default 200 check (packet_weight_grams > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0), -- price per packet, at time of sale
  line_total numeric(12, 2) generated always as (packets * unit_price) stored,
  created_at timestamptz not null default now()
);

create index sale_items_sale_idx on sale_items (sale_id);
create index sale_items_product_idx on sale_items (product_id);

-- ----------------------------------------------------------------------------
-- RLS — same "any authenticated user" policy as every other table
-- ----------------------------------------------------------------------------
alter table sales enable row level security;
alter table sale_items enable row level security;

create policy "Authenticated users can read sales" on sales
  for select to authenticated using (true);
create policy "Authenticated users can insert sales" on sales
  for insert to authenticated with check (true);
create policy "Authenticated users can update sales" on sales
  for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete sales" on sales
  for delete to authenticated using (true);

create policy "Authenticated users can read sale_items" on sale_items
  for select to authenticated using (true);
create policy "Authenticated users can insert sale_items" on sale_items
  for insert to authenticated with check (true);
create policy "Authenticated users can update sale_items" on sale_items
  for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete sale_items" on sale_items
  for delete to authenticated using (true);

-- ----------------------------------------------------------------------------
-- VIEW: sale_items joined with product + shop details, plus per-line
-- estimated profit range (using that product's min/max margin %).
-- This is what the dashboard and the Sales table both read from.
-- ----------------------------------------------------------------------------
create view sale_items_with_details as
select
  si.id,
  si.sale_id,
  s.sale_date,
  s.shop_id,
  sh.name as shop_name,
  si.product_id,
  p.name as product_name,
  si.packets,
  si.packet_weight_grams,
  (si.packets * si.packet_weight_grams) as quantity_grams,
  si.unit_price,
  si.line_total,
  p.profit_margin_min,
  p.profit_margin_max,
  round(si.line_total * p.profit_margin_min / 100, 2) as profit_low,
  round(si.line_total * p.profit_margin_max / 100, 2) as profit_high,
  s.notes,
  si.created_at
from sale_items si
join sales s on s.id = si.sale_id
join products p on p.id = si.product_id
join shops sh on sh.id = s.shop_id;

-- ----------------------------------------------------------------------------
-- VIEW: one row per bill, with item count + bill total (for the Sales list page)
-- ----------------------------------------------------------------------------
create view sales_with_totals as
select
  s.id,
  s.sale_date,
  s.shop_id,
  sh.name as shop_name,
  sh.phone as shop_phone,
  s.notes,
  s.created_at,
  count(si.id) as item_count,
  coalesce(sum(si.line_total), 0) as bill_total
from sales s
join shops sh on sh.id = s.shop_id
left join sale_items si on si.sale_id = s.id
group by s.id, sh.name, sh.phone;
