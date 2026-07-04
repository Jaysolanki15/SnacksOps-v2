"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { productSchema, type ProductFormValues } from "@/lib/validations";
import { toGrams } from "@/lib/utils";

export async function createProduct(values: ProductFormValues) {
  const parsed = productSchema.parse(values);
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("products").insert({
    name: parsed.name,
    wholesale_price: parsed.wholesale_price,
    weight_grams: toGrams(parsed.weight_value, parsed.weight_unit),
    display_unit: parsed.weight_unit,
    description: parsed.description || null,
    status: parsed.status,
    profit_margin_min: parsed.profit_margin_min,
    profit_margin_max: parsed.profit_margin_max,
    created_by: user?.id,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/products");
}

export async function updateProduct(id: string, values: ProductFormValues) {
  const parsed = productSchema.parse(values);
  const supabase = createClient();

  const { error } = await supabase
    .from("products")
    .update({
      name: parsed.name,
      wholesale_price: parsed.wholesale_price,
      weight_grams: toGrams(parsed.weight_value, parsed.weight_unit),
      display_unit: parsed.weight_unit,
      description: parsed.description || null,
      status: parsed.status,
      profit_margin_min: parsed.profit_margin_min,
      profit_margin_max: parsed.profit_margin_max,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/products");
}

export async function deleteProduct(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/products");
}
