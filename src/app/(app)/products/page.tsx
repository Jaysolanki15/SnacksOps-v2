import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { productColumns } from "./columns";
import { ProductFormDialog } from "./product-form-dialog";
import { PackageX } from "lucide-react";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const supabase = createClient();
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your snack product catalog and pricing"
        action={<ProductFormDialog />}
      />
      <DataTable
        columns={productColumns}
        data={(products as Product[]) ?? []}
        searchPlaceholder="Search products..."
        exportFileName="products"
        emptyState={
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <PackageX className="h-8 w-8" />
            <p>No products yet. Add your first product to get started.</p>
          </div>
        }
      />
    </div>
  );
}
