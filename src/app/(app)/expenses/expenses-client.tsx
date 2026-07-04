"use client";

import { useMemo, useState } from "react";
import { Receipt } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { expenseColumns } from "./columns";
import { EXPENSE_CATEGORIES } from "@/lib/types";
import type { Expense } from "@/lib/types";

export function ExpensesClient({ expenses }: { expenses: Expense[] }) {
  const [month, setMonth] = useState("");
  const [category, setCategory] = useState<string>("ALL");

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      const monthMatch = !month || e.expense_date.startsWith(month);
      const categoryMatch = category === "ALL" || e.category === category;
      return monthMatch && categoryMatch;
    });
  }, [expenses, month, category]);

  return (
    <DataTable
      columns={expenseColumns}
      data={filtered}
      searchPlaceholder="Search expenses..."
      exportFileName="expenses"
      toolbarExtra={
        <div className="flex items-center gap-2">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Categories</SelectItem>
              {EXPENSE_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-40" />
          {(month || category !== "ALL") && (
            <Button variant="ghost" size="sm" onClick={() => { setMonth(""); setCategory("ALL"); }}>
              Clear
            </Button>
          )}
        </div>
      }
      emptyState={
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Receipt className="h-8 w-8" />
          <p>No expenses recorded yet.</p>
        </div>
      }
    />
  );
}
