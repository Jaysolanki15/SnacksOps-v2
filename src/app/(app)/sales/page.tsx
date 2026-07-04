import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { SaleFormDialog } from "./sale-form-dialog";
import { SalesClient } from "./sales-client";
import type { Product, SaleWithTotals, Shop } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const supabase = createClient();

  const [{ data: sales }, { data: shops }, { data: products }] = await Promise.all([
    supabase.from("sales_with_totals").select("*").order("sale_date", { ascending: false }),
    supabase.from("shops").select("*").order("name"),
    supabase.from("products").select("*").order("name"),
  ]);

  return (
    <div>
      <PageHeader
        title="Sales / Billing"
        description="Record bills — which shop bought how much of each product"
        action={<SaleFormDialog shops={(shops as Shop[]) ?? []} products={(products as Product[]) ?? []} />}
      />
      <SalesClient
        sales={(sales as SaleWithTotals[]) ?? []}
        shops={(shops as Shop[]) ?? []}
        products={(products as Product[]) ?? []}
      />
    </div>
  );
}
