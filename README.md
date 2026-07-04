# SnackOps — Snack Manufacturing Business Manager

A production-ready internal business management app: Products, Daily Production, Shops/Customers, Expenses, and a live Dashboard. Built with Next.js 14 (App Router) + TypeScript, Tailwind + shadcn-style UI, Supabase (Postgres + Auth), Recharts, TanStack Table.

No user roles — everyone with a login sees and can do everything. Access is controlled purely by **who has an account**, which you manage from the Supabase dashboard.

---

## 1. One-time Supabase setup

1. Create a project at [supabase.com](https://supabase.com) (free tier is enough to start).
2. Go to **SQL Editor** → paste the contents of `supabase/migrations/0001_init.sql` → **Run**. This creates all 4 tables, indexes, constraints, the `production_with_value` view, and Row Level Security policies.
3. Go to **Authentication → Providers → Email** → turn **OFF** "Allow new users to sign up". This is what makes it invite-only.
4. Go to **Authentication → Users → Add user** → add an email + password for each family/staff member who should have access. To add someone later, just come back here — no code changes needed. To remove someone, delete their user here.
5. Go to **Project Settings → API** → copy the **Project URL** and **anon public key**.

## 2. Local setup

```bash
npm install
cp .env.local.example .env.local
# paste your Project URL and anon key into .env.local
npm run dev
```

Visit `http://localhost:3000`, log in with a user you created in step 4.

## 3. Deploy to Vercel

1. Push this project to a GitHub repo.
2. Go to [vercel.com/new](https://vercel.com/new) → import the repo.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. That's it — no other config needed.

To add teammates later: Supabase → Authentication → Users → Add user. They log in at your Vercel URL with the email/password you set for them.

---

## Architecture

```
src/
  app/
    login/page.tsx              # public login page
    (app)/                      # route group — everything here requires auth
      layout.tsx                # sidebar + header + mobile nav, redirects to /login if no session
      page.tsx                  # Dashboard
      products/
        page.tsx                # server component: fetches + renders table
        actions.ts               # server actions: createProduct/updateProduct/deleteProduct
        columns.tsx              # TanStack column defs
        product-form-dialog.tsx  # add/edit dialog (react-hook-form + zod)
      production/                # same pattern, + month filter + shift + product picker
      shops/                     # same pattern, + clickable phone/maps
      expenses/                  # same pattern, + category/month filters
  components/
    ui/                # shadcn-style primitives (button, input, dialog, select, table, ...)
    shared/             # DataTable (search+sort+pagination+export), DeleteDialog, PageHeader
    dashboard/          # StatCard, DashboardClient (all charts)
    layout/             # Sidebar, Header, MobileNav, ThemeProvider
  lib/
    supabase/           # client.ts (browser), server.ts (RSC/actions), middleware.ts (session refresh)
    types.ts            # TS types mirroring the DB schema
    validations.ts      # zod schemas, one per module
    utils.ts            # cn(), currency/date formatting, gram<->kg conversion helpers
  middleware.ts         # runs on every request, refreshes session, redirects unauthenticated users
supabase/
  migrations/0001_init.sql   # full schema, indexes, RLS policies, the dashboard view
```

### Why every module looks the same
Products, Shops, Expenses, and Production all follow one pattern: a server component `page.tsx` fetches data straight from Supabase (RLS makes this safe), a `columns.tsx` defines the table, a `*-form-dialog.tsx` handles add/edit with react-hook-form + zod, and `actions.ts` holds the Next.js Server Actions that do the actual insert/update/delete and call `revalidatePath` so the table refreshes automatically. Once you're comfortable with one module, you're comfortable with all of them — and adding a fifth module later means copying this exact pattern.

### The weight/quantity design (Module 4)
Every product's weight and every production entry's quantity is stored in the database as an **integer number of grams** (`weight_grams`, `quantity_grams`). The unit the user actually typed (`KG` or `GM`) and the value they typed are stored alongside it (`display_unit`, `display_quantity`) purely for showing it back to them exactly as entered. This means:
- A user can type "5 KG" on one entry and "500 GM" on another, and both display correctly.
- All dashboard math (totals, charts, production value) is done in grams, so nothing breaks from mixed units.
- `lib/utils.ts` has `toGrams()` / `fromGrams()` / `displayWeight()` helpers used everywhere this matters.

### Security
- Row Level Security is on for all 4 tables. Every policy requires `authenticated` — an anonymous visitor with just the public anon key can't read or write anything.
- Sign-up is disabled at the Supabase project level, so the only way to get an account is for you to create one in the dashboard.
- `middleware.ts` protects every route except `/login`; anyone without a session is redirected there automatically.
- All mutations happen through Server Actions running on the server, never by exposing a service-role key to the browser.

---

## What's included vs. what to extend

**Fully implemented:** all 4 modules (Products, Production, Shops, Expenses) with add/edit/delete, delete confirmations, toasts, validation, search, sort, pagination, Excel export, dark mode, mobile-friendly layout with bottom nav, and a dashboard with date-range filters, 8 stat cards, 4 charts (daily production trend, expense trend, expense breakdown pie, top produced products), and 3 recent-activity feeds.

**Straightforward to add later** (the scaffolding supports all of these without restructuring):
- More dashboard charts (weekly/monthly comparison bars, product distribution pie) — same recharts pattern as what's already in `dashboard-client.tsx`.
- Sales/Billing module — copy the Expenses pattern, link to `shops` and `products`.
- PDF invoices — the `pdf` generation approach fits naturally alongside Expenses/Sales.
- Raw material stock, employee management, payment tracking — each is a new table (add to the migration) + a module folder copying the existing pattern.
- Barcode support, WhatsApp sharing — additive, don't require schema changes to existing tables.

If you want, I can build any of these next — just say which one.
