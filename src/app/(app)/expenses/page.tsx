import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { ExpenseFormDialog } from "./expense-form-dialog";
import { ExpensesClient } from "./expenses-client";
import type { Expense } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ExpensesPage() {
  const supabase = createClient();
  const { data: expenses } = await supabase
    .from("expenses")
    .select("*")
    .order("expense_date", { ascending: false });

  return (
    <div>
      <PageHeader
        title="Expenses"
        description="Track daily business expenses across all categories"
        action={<ExpenseFormDialog />}
      />
      <ExpensesClient expenses={(expenses as Expense[]) ?? []} />
    </div>
  );
}
