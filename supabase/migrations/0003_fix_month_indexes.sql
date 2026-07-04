-- ============================================================================
-- Fix: date_trunc() on a bare `date` column isn't guaranteed IMMUTABLE by
-- Postgres in an index expression. Casting to `timestamp` first resolves it
-- to the IMMUTABLE overload. Run this once — it's safe even if some of
-- these indexes were never successfully created.
-- ============================================================================

-- Migration 1 indexes (skip harmlessly if they don't exist yet)
drop index if exists expenses_month_idx;
create index expenses_month_idx on expenses (date_trunc('month', expense_date::timestamp));

drop index if exists production_month_idx;
create index production_month_idx on production (date_trunc('month', production_date::timestamp));

-- Migration 2 index
drop index if exists sales_month_idx;
create index sales_month_idx on sales (date_trunc('month', sale_date::timestamp));
