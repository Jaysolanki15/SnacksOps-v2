"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { shopSchema, type ShopFormValues } from "@/lib/validations";

function clean(values: ShopFormValues) {
  return {
    name: values.name,
    owner_name: values.owner_name || null,
    phone: values.phone,
    alternate_phone: values.alternate_phone || null,
    address: values.address,
    city: values.city || null,
    state: values.state || null,
    pincode: values.pincode || null,
    google_maps_link: values.google_maps_link || null,
    gst_number: values.gst_number || null,
    notes: values.notes || null,
  };
}

export async function createShop(values: ShopFormValues) {
  const parsed = shopSchema.parse(values);
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("shops").insert({ ...clean(parsed), created_by: user?.id });
  if (error) throw new Error(error.message);
  revalidatePath("/shops");
}

export async function updateShop(id: string, values: ShopFormValues) {
  const parsed = shopSchema.parse(values);
  const supabase = createClient();

  const { error } = await supabase.from("shops").update(clean(parsed)).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/shops");
}

export async function deleteShop(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("shops").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/shops");
}
