"use client";

import { useMemo, useState } from "react";
import { Factory } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getProductionColumns } from "./columns";
import type { ProductionWithValue, Product } from "@/lib/types";

interface Props {
  production: ProductionWithValue[];
  products: Product[];
}

export function ProductionClient({ production, products }: Props) {
  const [month, setMonth] = useState<string>(""); // YYYY-MM

  const filtered = useMemo(() => {
    if (!month) return production;
    return production.filter((p) => p.production_date.startsWith(month));
  }, [production, month]);

  const columns = useMemo(() => getProductionColumns(products), [products]);

  return (
    <DataTable
      columns={columns}
      data={filtered}
      searchPlaceholder="Search production..."
      exportFileName="production"
      toolbarExtra={
        <div className="flex items-center gap-2">
          <Input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-40"
          />
          {month && (
            <Button variant="ghost" size="sm" onClick={() => setMonth("")}>Clear</Button>
          )}
        </div>
      }
      emptyState={
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Factory className="h-8 w-8" />
          <p>No production recorded yet.</p>
        </div>
      }
    />
  );
}
