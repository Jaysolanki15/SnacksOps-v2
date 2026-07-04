import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import type { Expense, Product, ProductionWithValue, SaleItemWithDetails, Shop } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = createClient();

  const [{ data: production }, { data: expenses }, { data: products }, { data: shops }, { data: saleItems }] =
    await Promise.all([
      supabase.from("production_with_value").select("*").order("production_date", { ascending: false }),
      supabase.from("expenses").select("*").order("expense_date", { ascending: false }),
      supabase.from("products").select("*"),
      supabase.from("shops").select("*").order("created_at", { ascending: false }),
      supabase.from("sale_items_with_details").select("*").order("sale_date", { ascending: false }),
    ]);

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of production, sales, and expenses" />
      <DashboardClient
        production={(production as ProductionWithValue[]) ?? []}
        expenses={(expenses as Expense[]) ?? []}
        products={(products as Product[]) ?? []}
        shops={(shops as Shop[]) ?? []}
        saleItems={(saleItems as SaleItemWithDetails[]) ?? []}
      />
    </div>
  );
}
