import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { ProductionFormDialog } from "./production-form-dialog";
import { ProductionClient } from "./production-client";
import type { Product, ProductionWithValue } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProductionPage() {
  const supabase = createClient();

  const [{ data: production }, { data: products }] = await Promise.all([
    supabase.from("production_with_value").select("*").order("production_date", { ascending: false }),
    supabase.from("products").select("*").order("name"),
  ]);

  return (
    <div>
      <PageHeader
        title="Production"
        description="Record and track daily production of every product"
        action={<ProductionFormDialog products={(products as Product[]) ?? []} />}
      />
      <ProductionClient
        production={(production as ProductionWithValue[]) ?? []}
        products={(products as Product[]) ?? []}
      />
    </div>
  );
}
