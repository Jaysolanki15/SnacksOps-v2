import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters").max(120),
  wholesale_price: z.coerce.number().min(0, "Price cannot be negative"),
  weight_value: z.coerce.number().positive("Weight must be greater than 0"),
  weight_unit: z.enum(["KG", "GM"]),
  description: z.string().max(500).optional().or(z.literal("")),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  profit_margin_min: z.coerce.number().min(0, "Cannot be negative").max(100, "Max is 100%"),
  profit_margin_max: z.coerce.number().min(0, "Cannot be negative").max(100, "Max is 100%"),
}).refine((data) => data.profit_margin_max >= data.profit_margin_min, {
  message: "Max margin must be greater than or equal to min margin",
  path: ["profit_margin_max"],
});
export type ProductFormValues = z.infer<typeof productSchema>;

export const shopSchema = z.object({
  name: z.string().min(2, "Shop name is required").max(120),
  owner_name: z.string().max(120).optional().or(z.literal("")),
  phone: z.string().min(10, "Enter a valid phone number").max(15),
  alternate_phone: z.string().max(15).optional().or(z.literal("")),
  address: z.string().min(5, "Address is required").max(300),
  city: z.string().max(80).optional().or(z.literal("")),
  state: z.string().max(80).optional().or(z.literal("")),
  pincode: z.string().max(10).optional().or(z.literal("")),
  google_maps_link: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  gst_number: z.string().max(20).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
});
export type ShopFormValues = z.infer<typeof shopSchema>;

export const expenseSchema = z.object({
  name: z.string().min(2, "Expense name is required").max(120),
  category: z.enum([
    "OIL", "GAS", "FLOUR", "SALARY", "ELECTRICITY",
    "TRANSPORT", "MAINTENANCE", "PACKAGING", "HOUSEHOLD", "OTHER",
  ]),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  expense_date: z.string().min(1, "Date is required"),
  payment_method: z.enum(["CASH", "UPI", "BANK_TRANSFER", "CARD", "CHEQUE", "OTHER"]),
  notes: z.string().max(500).optional().or(z.literal("")),
});
export type ExpenseFormValues = z.infer<typeof expenseSchema>;

export const productionSchema = z.object({
  production_date: z.string().min(1, "Date is required"),
  product_id: z.string().uuid("Select a product"),
  quantity_value: z.coerce.number().positive("Quantity must be greater than 0"),
  quantity_unit: z.enum(["KG", "GM"]),
  shift: z.enum(["MORNING", "AFTERNOON", "EVENING", "NIGHT"]).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
});
export type ProductionFormValues = z.infer<typeof productionSchema>;

// ----------------------------------------------------------------------------
// Sales (Billing) — a bill has one shop/date and 1+ product line items.
// ----------------------------------------------------------------------------
export const saleItemSchema = z.object({
  product_id: z.string().uuid("Select a product"),
  packets: z.coerce.number().int("Must be a whole number").positive("Must be at least 1 packet"),
  packet_weight_grams: z.coerce.number().positive("Must be greater than 0").default(200),
  unit_price: z.coerce.number().min(0, "Cannot be negative"),
});

export const saleSchema = z.object({
  sale_date: z.string().min(1, "Date is required"),
  shop_id: z.string().uuid("Select a shop"),
  notes: z.string().max(500).optional().or(z.literal("")),
  items: z.array(saleItemSchema).min(1, "Add at least one product to the bill"),
});
export type SaleItemFormValues = z.infer<typeof saleItemSchema>;
export type SaleFormValues = z.infer<typeof saleSchema>;
