"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { ProductFormDialog } from "./product-form-dialog";
import { deleteProduct } from "./actions";
import { displayWeight, formatCurrency, formatDate } from "@/lib/utils";
import type { Product } from "@/lib/types";

export const productColumns: ColumnDef<Product>[] = [
  { accessorKey: "name", header: "Product Name" },
  {
    accessorKey: "wholesale_price",
    header: "Wholesale Price",
    cell: ({ row }) => formatCurrency(row.original.wholesale_price),
  },
  {
    accessorKey: "weight_grams",
    header: "Weight",
    cell: ({ row }) => displayWeight(row.original.weight_grams),
  },
  {
    id: "profit_margin",
    header: "Profit Margin",
    cell: ({ row }) => `${row.original.profit_margin_min}% - ${row.original.profit_margin_max}%`,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.status === "ACTIVE" ? "success" : "secondary"}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "created_at",
    header: "Created",
    cell: ({ row }) => formatDate(row.original.created_at),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <ProductFormDialog product={row.original} />
        <DeleteDialog
          itemName={row.original.name}
          onConfirm={async () => {
            try {
              await deleteProduct(row.original.id);
              toast.success("Product deleted successfully");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed to delete");
            }
          }}
        />
      </div>
    ),
  },
];
