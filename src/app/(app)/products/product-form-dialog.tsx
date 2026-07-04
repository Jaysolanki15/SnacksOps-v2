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
import { productSchema, type ProductFormValues } from "@/lib/validations";
import { fromGrams } from "@/lib/utils";
import { createProduct, updateProduct } from "./actions";
import type { Product } from "@/lib/types";

export function ProductFormDialog({ product }: { product?: Product }) {
  const [open, setOpen] = useState(false);
  const isEdit = !!product;

  const {
    register, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch,
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name: product.name,
          wholesale_price: product.wholesale_price,
          weight_value: fromGrams(product.weight_grams, product.display_unit),
          weight_unit: product.display_unit,
          description: product.description ?? "",
          status: product.status,
          profit_margin_min: product.profit_margin_min,
          profit_margin_max: product.profit_margin_max,
        }
      : { name: "", wholesale_price: 0, weight_value: 0, weight_unit: "GM", description: "", status: "ACTIVE", profit_margin_min: 0, profit_margin_max: 0 },
  });

  async function onSubmit(values: ProductFormValues) {
    try {
      if (isEdit) {
        await updateProduct(product!.id, values);
        toast.success("Product updated successfully");
      } else {
        await createProduct(values);
        toast.success("Product added successfully");
        reset();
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
          <Button><Plus className="h-4 w-4" /> Add Product</Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Product" : "Add New Product"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Product Name *</Label>
            <Input id="name" {...register("name")} placeholder="e.g. Classic Masala Chips" />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="wholesale_price">Wholesale Price (₹) *</Label>
            <Input id="wholesale_price" type="number" step="0.01" {...register("wholesale_price")} />
            {errors.wholesale_price && <p className="text-xs text-destructive">{errors.wholesale_price.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="weight_value">Weight *</Label>
              <Input id="weight_value" type="number" step="0.01" {...register("weight_value")} />
              {errors.weight_value && <p className="text-xs text-destructive">{errors.weight_value.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Unit *</Label>
              <Select value={watch("weight_unit")} onValueChange={(v) => setValue("weight_unit", v as "KG" | "GM")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="GM">GM (grams)</SelectItem>
                  <SelectItem value="KG">KG (kilograms)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register("description")} placeholder="Optional notes about this product" />
          </div>

          <div className="space-y-2">
            <Label>Estimated Profit Margin (%) *</Label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Input type="number" step="0.1" placeholder="Min e.g. 40" {...register("profit_margin_min")} />
                {errors.profit_margin_min && <p className="text-xs text-destructive mt-1">{errors.profit_margin_min.message}</p>}
              </div>
              <div>
                <Input type="number" step="0.1" placeholder="Max e.g. 50" {...register("profit_margin_max")} />
                {errors.profit_margin_max && <p className="text-xs text-destructive mt-1">{errors.profit_margin_max.message}</p>}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              A range since raw material cost varies — e.g. 40 to 50 means you estimate 40-50% profit on this product&apos;s sale price.
            </p>
          </div>

          <div className="space-y-2">
            <Label>Status</Label>
            <Select value={watch("status")} onValueChange={(v) => setValue("status", v as "ACTIVE" | "INACTIVE")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Add Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
