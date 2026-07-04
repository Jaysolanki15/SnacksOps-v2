"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { ExpenseFormDialog } from "./expense-form-dialog";
import { deleteExpense } from "./actions";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Expense } from "@/lib/types";

export const expenseColumns: ColumnDef<Expense>[] = [
  {
    accessorKey: "expense_date",
    header: "Date",
    cell: ({ row }) => formatDate(row.original.expense_date),
  },
  { accessorKey: "name", header: "Expense" },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => <Badge variant="secondary">{row.original.category}</Badge>,
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => <span className="font-medium">{formatCurrency(row.original.amount)}</span>,
  },
  {
    accessorKey: "payment_method",
    header: "Payment",
    cell: ({ row }) => row.original.payment_method.replace("_", " "),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <ExpenseFormDialog expense={row.original} />
        <DeleteDialog
          itemName={row.original.name}
          onConfirm={async () => {
            try {
              await deleteExpense(row.original.id);
              toast.success("Expense deleted successfully");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed to delete");
            }
          }}
        />
      </div>
    ),
  },
];
