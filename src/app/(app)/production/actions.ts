"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { productionSchema, type ProductionFormValues } from "@/lib/validations";
import { toGrams } from "@/lib/utils";

export async function createProduction(values: ProductionFormValues) {
  const parsed = productionSchema.parse(values);
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase.from("production").insert({
    production_date: parsed.production_date,
    product_id: parsed.product_id,
    quantity_grams: toGrams(parsed.quantity_value, parsed.quantity_unit),
    display_unit: parsed.quantity_unit,
    display_quantity: parsed.quantity_value,
    shift: parsed.shift || null,
    notes: parsed.notes || null,
    created_by: user?.id,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/production");
  revalidatePath("/");
}

export async function updateProduction(id: string, values: ProductionFormValues) {
  const parsed = productionSchema.parse(values);
  const supabase = createClient();

  const { error } = await supabase
    .from("production")
    .update({
      production_date: parsed.production_date,
      product_id: parsed.product_id,
      quantity_grams: toGrams(parsed.quantity_value, parsed.quantity_unit),
      display_unit: parsed.quantity_unit,
      display_quantity: parsed.quantity_value,
      shift: parsed.shift || null,
      notes: parsed.notes || null,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/production");
  revalidatePath("/");
}

export async function deleteProduction(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from("production").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/production");
  revalidatePath("/");
}
