"use client";

import { useMemo, useState } from "react";
import { Receipt } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getSaleColumns } from "./columns";
import type { SaleWithTotals, Product, Shop } from "@/lib/types";

interface Props {
  sales: SaleWithTotals[];
  shops: Shop[];
  products: Product[];
}

export function SalesClient({ sales, shops, products }: Props) {
  const [month, setMonth] = useState("");
  const [shopId, setShopId] = useState<string>("ALL");

  const filtered = useMemo(() => {
    return sales.filter((s) => {
      const monthMatch = !month || s.sale_date.startsWith(month);
      const shopMatch = shopId === "ALL" || s.shop_id === shopId;
      return monthMatch && shopMatch;
    });
  }, [sales, month, shopId]);

  const columns = useMemo(() => getSaleColumns(shops, products), [shops, products]);

  return (
    <DataTable
      columns={columns}
      data={filtered}
      searchPlaceholder="Search bills..."
      exportFileName="sales"
      toolbarExtra={
        <div className="flex items-center gap-2">
          <Select value={shopId} onValueChange={setShopId}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Shops</SelectItem>
              {shops.map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-40" />
          {(month || shopId !== "ALL") && (
            <Button variant="ghost" size="sm" onClick={() => { setMonth(""); setShopId("ALL"); }}>
              Clear
            </Button>
          )}
        </div>
      }
      emptyState={
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Receipt className="h-8 w-8" />
          <p>No bills recorded yet.</p>
        </div>
      }
    />
  );
}
