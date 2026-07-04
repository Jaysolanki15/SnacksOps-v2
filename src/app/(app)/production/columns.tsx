"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { ProductionFormDialog } from "./production-form-dialog";
import { deleteProduction } from "./actions";
import { formatDate } from "@/lib/utils";
import type { ProductionWithValue, Product } from "@/lib/types";

export function getProductionColumns(products: Product[]): ColumnDef<ProductionWithValue>[] {
  return [
    {
      accessorKey: "production_date",
      header: "Date",
      cell: ({ row }) => formatDate(row.original.production_date),
    },
    { accessorKey: "product_name", header: "Product" },
    {
      accessorKey: "display_quantity",
      header: "Quantity",
      cell: ({ row }) => `${row.original.display_quantity} ${row.original.display_unit}`,
    },
    {
      accessorKey: "shift",
      header: "Shift",
      cell: ({ row }) => row.original.shift ? <Badge variant="outline">{row.original.shift}</Badge> : "—",
    },
    { accessorKey: "notes", header: "Notes", cell: ({ row }) => row.original.notes || "—" },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <ProductionFormDialog products={products} production={row.original} />
          <DeleteDialog
            itemName="this production entry"
            onConfirm={async () => {
              try {
                await deleteProduction(row.original.id);
                toast.success("Production entry deleted successfully");
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed to delete");
              }
            }}
          />
        </div>
      ),
    },
  ];
}
