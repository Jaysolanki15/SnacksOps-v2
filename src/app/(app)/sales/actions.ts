"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { saleSchema, type SaleFormValues } from "@/lib/validations";

export async function createSale(values: SaleFormValues) {
  const parsed = saleSchema.parse(values);
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: sale, error: saleError } = await supabase
    .from("sales")
    .insert({
      sale_date: parsed.sale_date,
      shop_id: parsed.shop_id,
      notes: parsed.notes || null,
      created_by: user?.id,
    })
    .select("id")
    .single();

  if (saleError || !sale) throw new Error(saleError?.message ?? "Failed to create bill");

  const { error: itemsError } = await supabase.from("sale_items").insert(
    parsed.items.map((item) => ({
      sale_id: sale.id,
      product_id: item.product_id,
      packets: item.packets,
      packet_weight_grams: item.packet_weight_grams,
      unit_price: item.unit_price,
    }))
  );

  if (itemsError) {
    // Roll back the bill header if line items failed to insert
    await supabase.from("sales").delete().eq("id", sale.id);
    throw new Error(itemsError.message);
  }

  revalidatePath("/sales");
  revalidatePath("/");
}

export async function updateSale(id: string, values: SaleFormValues) {
  const parsed = saleSchema.parse(values);
  const supabase = createClient();

  const { error: saleError } = await supabase
    .from("sales")
    .update({
      sale_date: parsed.sale_date,
      shop_id: parsed.shop_id,
      notes: parsed.notes || null,
    })
    .eq("id", id);

  if (saleError) throw new Error(saleError.message);

  // Simplest reliable strategy for editing a bill: replace all line items.
  const { error: deleteError } = await supabase.from("sale_items").delete().eq("sale_id", id);
  if (deleteError) throw new Error(deleteError.message);

  const { error: itemsError } = await supabase.from("sale_items").insert(
    parsed.items.map((item) => ({
      sale_id: id,
      product_id: item.product_id,
      packets: item.packets,
      packet_weight_grams: item.packet_weight_grams,
      unit_price: item.unit_price,
    }))
  );

  if (itemsError) throw new Error(itemsError.message);

  revalidatePath("/sales");
  revalidatePath("/");
}

export async function deleteSale(id: string) {
  const supabase = createClient();
  // sale_items has "on delete cascade" from sales, so this removes line items too.
  const { error } = await supabase.from("sales").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/sales");
  revalidatePath("/");
}

export async function getSaleForEdit(saleId: string) {
  const supabase = createClient();
  const [{ data: sale, error: saleError }, { data: items, error: itemsError }] = await Promise.all([
    supabase.from("sales").select("*").eq("id", saleId).single(),
    supabase.from("sale_items").select("*").eq("sale_id", saleId).order("created_at"),
  ]);
  if (saleError) throw new Error(saleError.message);
  if (itemsError) throw new Error(itemsError.message);
  return { sale, items: items ?? [] };
}
