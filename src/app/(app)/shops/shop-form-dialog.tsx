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
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { shopSchema, type ShopFormValues } from "@/lib/validations";
import { createShop, updateShop } from "./actions";
import type { Shop } from "@/lib/types";

export function ShopFormDialog({ shop }: { shop?: Shop }) {
  const [open, setOpen] = useState(false);
  const isEdit = !!shop;

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<ShopFormValues>({
    resolver: zodResolver(shopSchema),
    defaultValues: shop
      ? {
          name: shop.name, owner_name: shop.owner_name ?? "", phone: shop.phone,
          alternate_phone: shop.alternate_phone ?? "", address: shop.address,
          city: shop.city ?? "", state: shop.state ?? "", pincode: shop.pincode ?? "",
          google_maps_link: shop.google_maps_link ?? "", gst_number: shop.gst_number ?? "",
          notes: shop.notes ?? "",
        }
      : {
          name: "", owner_name: "", phone: "", alternate_phone: "", address: "",
          city: "", state: "", pincode: "", google_maps_link: "", gst_number: "", notes: "",
        },
  });

  async function onSubmit(values: ShopFormValues) {
    try {
      if (isEdit) {
        await updateShop(shop!.id, values);
        toast.success("Shop updated successfully");
      } else {
        await createShop(values);
        toast.success("Shop added successfully");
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
          <Button><Plus className="h-4 w-4" /> Add Shop</Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>{isEdit ? "Edit Shop" : "Add New Shop"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label htmlFor="name">Shop Name *</Label>
              <Input id="name" {...register("name")} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2 col-span-2 sm:col-span-1">
              <Label htmlFor="owner_name">Owner Name</Label>
              <Input id="owner_name" {...register("owner_name")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input id="phone" type="tel" {...register("phone")} />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="alternate_phone">Alternate Phone</Label>
              <Input id="alternate_phone" type="tel" {...register("alternate_phone")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Textarea id="address" {...register("address")} />
            {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" {...register("city")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input id="state" {...register("state")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pincode">Pincode</Label>
              <Input id="pincode" {...register("pincode")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="google_maps_link">Google Maps Link</Label>
              <Input id="google_maps_link" placeholder="https://maps.google.com/..." {...register("google_maps_link")} />
              {errors.google_maps_link && <p className="text-xs text-destructive">{errors.google_maps_link.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="gst_number">GST Number</Label>
              <Input id="gst_number" {...register("gst_number")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" {...register("notes")} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "Save Changes" : "Add Shop"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
