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
import { productionSchema, type ProductionFormValues } from "@/lib/validations";
import { createProduction, updateProduction } from "./actions";
import type { Production, Product, ProductionShift } from "@/lib/types";
import { PRODUCTION_SHIFTS } from "@/lib/types";

interface Props {
  products: Product[];
  production?: Production;
}

export function ProductionFormDialog({ products, production }: Props) {
  const [open, setOpen] = useState(false);
  const isEdit = !!production;
  const today = new Date().toISOString().slice(0, 10);

  const {
    register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch,
  } = useForm<ProductionFormValues>({
    resolver: zodResolver(productionSchema),
    defaultValues: production
      ? {
          production_date: production.production_date,
          product_id: production.product_id,
          quantity_value: production.display_quantity,
          quantity_unit: production.display_unit,
          shift: production.shift ?? "",
          notes: production.notes ?? "",
        }
      : { production_date: today, product_id: "", quantity_value: 0, quantity_unit: "KG", shift: "", notes: "" },
  });

  async function onSubmit(values: ProductionFormValues) {
    try {
      if (isEdit) {
        await updateProduction(production!.id, values);
        toast.success("Production entry updated successfully");
      } else {
        await createProduction(values);
        toast.success("Production entry added successfully");
        reset({ production_date: today, product_id: "", quantity_value: 0, quantity_unit: "KG", shift: "", notes: "" });
      }
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const activeProducts = products.filter((p) => p.status === "ACTIVE" || p.id === production?.product_id);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
        ) : (
          <Button size="lg"><Plus className="h-4 w-4" /> Add Production</Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Production Entry" : "Record Today's Production"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="production_date">Production Date *</Label>
            <Input id="production_date" type="date" max={today} {...register("production_date")} />
            {errors.production_date && <p className="text-xs text-destructive">{errors.production_date.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Product *</Label>
            <Select value={watch("product_id")} onValueChange={(v) => setValue("product_id", v)}>
              <SelectTrigger><SelectValue placeholder="Select a product" /></SelectTrigger>
              <SelectContent>
                {activeProducts.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.product_id && <p className="text-xs text-destructive">{errors.product_id.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="quantity_value">Quantity *</Label>
              <Input id="quantity_value" type="number" step="0.01" placeholder="e.g. 5" {...register("quantity_value")} />
              {errors.quantity_value && <p className="text-xs text-destructive">{errors.quantity_value.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Unit *</Label>
              <Select value={watch("quantity_unit")} onValueChange={(v) => setValue("quantity_unit", v as "KG" | "GM")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="KG">KG</SelectItem>
                  <SelectItem value="GM">GM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Shift (optional)</Label>
            <Select value={watch("shift") || undefined} onValueChange={(v) => setValue("shift", v as ProductionShift)}>
              <SelectTrigger><SelectValue placeholder="Select shift" /></SelectTrigger>
              <SelectContent>
                {PRODUCTION_SHIFTS.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...register("notes")} placeholder="Optional" />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Add Entry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
