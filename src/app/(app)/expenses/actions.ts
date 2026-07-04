"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { expenseSchema, type ExpenseFormValues } from "@/lib/validations";

export async function createExpense(values: ExpenseFormValues) {
  const parsed = expenseSchema.parse(values);
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("expenses").insert({
    name: parsed.name,
    category: parsed.category,
    amount: parsed.amount,
    expense_date: parsed.expense_date,
    payment_method: parsed.payment_method,
    notes: parsed.notes || null,
    created_by: user?.id,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/expenses");
  revalidatePath("/");
}

export async function updateExpense(id: string, values: ExpenseFormValues) {
  const parsed = expenseSchema.parse(values);
  const supabase = createClient();

  const { error } = await supabase
    .from("expenses")
    .update({
      name: parsed.name,
      category: parsed.category,
      amount: parsed.amount,
      expense_date: parsed.expense_date,
      payment_method: parsed.payment_method,
      notes: parsed.notes || null,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/expenses");
  revalidatePath("/");
}

export async function deleteExpense(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/expenses");
  revalidatePath("/");
}
