"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { SaleFormDialog } from "./sale-form-dialog";
import { deleteSale } from "./actions";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { SaleWithTotals, Product, Shop } from "@/lib/types";

export function getSaleColumns(shops: Shop[], products: Product[]): ColumnDef<SaleWithTotals>[] {
  return [
    { accessorKey: "sale_date", header: "Date", cell: ({ row }) => formatDate(row.original.sale_date) },
    { accessorKey: "shop_name", header: "Shop" },
    {
      accessorKey: "item_count",
      header: "Items",
      cell: ({ row }) => <Badge variant="outline">{row.original.item_count}</Badge>,
    },
    {
      accessorKey: "bill_total",
      header: "Bill Total",
      cell: ({ row }) => <span className="font-medium">{formatCurrency(row.original.bill_total)}</span>,
    },
    { accessorKey: "notes", header: "Notes", cell: ({ row }) => row.original.notes || "—" },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <SaleFormDialog shops={shops} products={products} saleId={row.original.id} />
          <DeleteDialog
            itemName={`the bill for ${row.original.shop_name}`}
            onConfirm={async () => {
              try {
                await deleteSale(row.original.id);
                toast.success("Bill deleted successfully");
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
