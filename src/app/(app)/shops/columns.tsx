"use client";

import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { MapPin, Phone } from "lucide-react";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { ShopFormDialog } from "./shop-form-dialog";
import { deleteShop } from "./actions";
import type { Shop } from "@/lib/types";

export const shopColumns: ColumnDef<Shop>[] = [
  { accessorKey: "name", header: "Shop Name" },
  { accessorKey: "owner_name", header: "Owner", cell: ({ row }) => row.original.owner_name || "—" },
  {
    accessorKey: "phone",
    header: "Phone",
    cell: ({ row }) => (
      <a
        href={`tel:${row.original.phone}`}
        className="inline-flex items-center gap-1.5 text-primary hover:underline"
      >
        <Phone className="h-3.5 w-3.5" />
        {row.original.phone}
      </a>
    ),
  },
  {
    accessorKey: "city",
    header: "City",
    cell: ({ row }) => [row.original.city, row.original.state].filter(Boolean).join(", ") || "—",
  },
  {
    id: "maps",
    header: "Map",
    cell: ({ row }) =>
      row.original.google_maps_link ? (
        <a
          href={row.original.google_maps_link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-primary hover:underline"
        >
          <MapPin className="h-3.5 w-3.5" /> View
        </a>
      ) : (
        "—"
      ),
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        <ShopFormDialog shop={row.original} />
        <DeleteDialog
          itemName={row.original.name}
          onConfirm={async () => {
            try {
              await deleteShop(row.original.id);
              toast.success("Shop deleted successfully");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed to delete");
            }
          }}
        />
      </div>
    ),
  },
];
