import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { shopColumns } from "./columns";
import { ShopFormDialog } from "./shop-form-dialog";
import { Store } from "lucide-react";
import type { Shop } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ShopsPage() {
  const supabase = createClient();
  const { data: shops } = await supabase
    .from("shops")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <PageHeader
        title="Shops / Customers"
        description="Manage the shops and customers you supply"
        action={<ShopFormDialog />}
      />
      <DataTable
        columns={shopColumns}
        data={(shops as Shop[]) ?? []}
        searchPlaceholder="Search shops..."
        exportFileName="shops"
        emptyState={
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Store className="h-8 w-8" />
            <p>No shops added yet.</p>
          </div>
        }
      />
    </div>
  );
}
