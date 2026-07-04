"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { expenseSchema, type ExpenseFormValues } from "@/lib/validations";
import { createExpense, updateExpense } from "./actions";
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from "@/lib/types";
import type { Expense, ExpenseCategory, PaymentMethod } from "@/lib/types";

export function ExpenseFormDialog({ expense }: { expense?: Expense }) {
  const [open, setOpen] = useState(false);
  const isEdit = !!expense;
  const today = new Date().toISOString().slice(0, 10);

  const {
    register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch,
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: expense
      ? {
          name: expense.name, category: expense.category, amount: expense.amount,
          expense_date: expense.expense_date, payment_method: expense.payment_method,
          notes: expense.notes ?? "",
        }
      : { name: "", category: "OTHER", amount: 0, expense_date: today, payment_method: "CASH", notes: "" },
  });

  async function onSubmit(values: ExpenseFormValues) {
    try {
      if (isEdit) {
        await updateExpense(expense!.id, values);
        toast.success("Expense updated successfully");
      } else {
        await createExpense(values);
        toast.success("Expense added successfully");
        reset({ name: "", category: "OTHER", amount: 0, expense_date: today, payment_method: "CASH", notes: "" });
      }
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
        ) : (
          <Button><Plus className="h-4 w-4" /> Add Expense</Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>{isEdit ? "Edit Expense" : "Add New Expense"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Expense Name *</Label>
            <Input id="name" {...register("name")} placeholder="e.g. Sunflower oil - 15L can" />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={watch("category")} onValueChange={(v) => setValue("category", v as ExpenseCategory)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (₹) *</Label>
              <Input id="amount" type="number" step="0.01" {...register("amount")} />
              {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="expense_date">Date *</Label>
              <Input id="expense_date" type="date" max={today} {...register("expense_date")} />
              <p className="text-xs text-muted-foreground">Defaults to today — pick an earlier date if you forgot to log it.</p>
            </div>
            <div className="space-y-2">
              <Label>Payment Method *</Label>
              <Select value={watch("payment_method")} onValueChange={(v) => setValue("payment_method", v as PaymentMethod)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => (
                    <SelectItem key={m} value={m}>{m.replace("_", " ")}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...register("notes")} placeholder="Optional" />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Add Expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
