"use client";

import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { saleSchema, type SaleFormValues } from "@/lib/validations";
import { createSale, updateSale, getSaleForEdit } from "./actions";
import { formatCurrency } from "@/lib/utils";
import type { Product, Shop } from "@/lib/types";

interface Props {
  shops: Shop[];
  products: Product[];
  saleId?: string; // if provided, this is an edit dialog
}

const emptyItem = { product_id: "", packets: 1, packet_weight_grams: 200, unit_price: 0 };

export function SaleFormDialog({ shops, products, saleId }: Props) {
  const [open, setOpen] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const isEdit = !!saleId;
  const today = new Date().toISOString().slice(0, 10);

  const {
    register, control, handleSubmit, formState: { errors, isSubmitting }, reset, setValue, watch,
  } = useForm<SaleFormValues>({
    resolver: zodResolver(saleSchema),
    defaultValues: { sale_date: today, shop_id: "", notes: "", items: [emptyItem] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const items = watch("items");

  // When opening an edit dialog, load the existing bill + line items
  useEffect(() => {
    if (open && isEdit && saleId) {
      setLoadingExisting(true);
      getSaleForEdit(saleId)
        .then(({ sale, items: existingItems }) => {
          reset({
            sale_date: sale.sale_date,
            shop_id: sale.shop_id,
            notes: sale.notes ?? "",
            items: existingItems.length
              ? existingItems.map((i) => ({
                  product_id: i.product_id,
                  packets: i.packets,
                  packet_weight_grams: i.packet_weight_grams,
                  unit_price: i.unit_price,
                }))
              : [emptyItem],
          });
        })
        .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load bill"))
        .finally(() => setLoadingExisting(false));
    }
    if (open && !isEdit) {
      reset({ sale_date: today, shop_id: "", notes: "", items: [emptyItem] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Auto-fill unit price when a product is picked on a line, if price is still 0
  function handleProductChange(index: number, productId: string) {
    setValue(`items.${index}.product_id`, productId);
    const product = products.find((p) => p.id === productId);
    if (product && (!items[index]?.unit_price || items[index].unit_price === 0)) {
      setValue(`items.${index}.unit_price`, product.wholesale_price);
    }
  }

  async function onSubmit(values: SaleFormValues) {
    try {
      if (isEdit && saleId) {
        await updateSale(saleId, values);
        toast.success("Bill updated successfully");
      } else {
        await createSale(values);
        toast.success("Bill added successfully");
        reset({ sale_date: today, shop_id: "", notes: "", items: [emptyItem] });
      }
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const billTotal = items?.reduce((sum, i) => sum + (i.packets || 0) * (i.unit_price || 0), 0) ?? 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
        ) : (
          <Button size="lg"><Plus className="h-4 w-4" /> New Bill</Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>{isEdit ? "Edit Bill" : "Create New Bill"}</DialogTitle></DialogHeader>

        {loadingExisting ? (
          <div className="py-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="sale_date">Bill Date *</Label>
                <Input id="sale_date" type="date" max={today} {...register("sale_date")} />
                {errors.sale_date && <p className="text-xs text-destructive">{errors.sale_date.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Shop *</Label>
                <Select value={watch("shop_id")} onValueChange={(v) => setValue("shop_id", v)}>
                  <SelectTrigger><SelectValue placeholder="Select a shop" /></SelectTrigger>
                  <SelectContent>
                    {shops.map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.shop_id && <p className="text-xs text-destructive">{errors.shop_id.message}</p>}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Products in this bill *</Label>
                <Button type="button" variant="outline" size="sm" onClick={() => append(emptyItem)}>
                  <Plus className="h-3.5 w-3.5" /> Add Product
                </Button>
              </div>

              <div className="space-y-3">
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-12 gap-2 items-start border rounded-lg p-3">
                    <div className="col-span-12 sm:col-span-4">
                      <Label className="text-xs text-muted-foreground">Product</Label>
                      <Select
                        value={items?.[index]?.product_id}
                        onValueChange={(v) => handleProductChange(index, v)}
                      >
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          {products.map((p) => (
                            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <Label className="text-xs text-muted-foreground">Packets</Label>
                      <Input type="number" min={1} {...register(`items.${index}.packets`)} />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <Label className="text-xs text-muted-foreground">Pkt (gm)</Label>
                      <Input type="number" {...register(`items.${index}.packet_weight_grams`)} />
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <Label className="text-xs text-muted-foreground">Price/pkt</Label>
                      <Input type="number" step="0.01" {...register(`items.${index}.unit_price`)} />
                    </div>
                    <div className="col-span-1 flex items-end justify-end h-full pt-5">
                      {fields.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {errors.items && !Array.isArray(errors.items) && (
                <p className="text-xs text-destructive">{errors.items.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <p className="text-sm font-medium">Bill Total: {formatCurrency(billTotal)}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" {...register("notes")} placeholder="Optional" />
            </div>

            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEdit ? "Save Changes" : "Create Bill"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
