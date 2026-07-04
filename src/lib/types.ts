export type WeightUnit = "KG" | "GM";
export type ProductStatus = "ACTIVE" | "INACTIVE";
export type ExpenseCategory =
  | "OIL" | "GAS" | "FLOUR" | "SALARY" | "ELECTRICITY"
  | "TRANSPORT" | "MAINTENANCE" | "PACKAGING" | "HOUSEHOLD" | "OTHER";
export type PaymentMethod = "CASH" | "UPI" | "BANK_TRANSFER" | "CARD" | "CHEQUE" | "OTHER";
export type ProductionShift = "MORNING" | "AFTERNOON" | "EVENING" | "NIGHT";

export interface Product {
  id: string;
  name: string;
  wholesale_price: number;
  weight_grams: number;
  display_unit: WeightUnit;
  description: string | null;
  status: ProductStatus;
  profit_margin_min: number;
  profit_margin_max: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface Shop {
  id: string;
  name: string;
  owner_name: string | null;
  phone: string;
  alternate_phone: string | null;
  address: string;
  city: string | null;
  state: string | null;
  pincode: string | null;
  google_maps_link: string | null;
  gst_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface Expense {
  id: string;
  name: string;
  category: ExpenseCategory;
  amount: number;
  expense_date: string;
  payment_method: PaymentMethod;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface Production {
  id: string;
  production_date: string;
  product_id: string;
  quantity_grams: number;
  display_unit: WeightUnit;
  display_quantity: number;
  shift: ProductionShift | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface ProductionWithValue extends Production {
  product_name: string;
  production_value: number;
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "OIL", "GAS", "FLOUR", "SALARY", "ELECTRICITY",
  "TRANSPORT", "MAINTENANCE", "PACKAGING", "HOUSEHOLD", "OTHER",
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  "CASH", "UPI", "BANK_TRANSFER", "CARD", "CHEQUE", "OTHER",
];

export const PRODUCTION_SHIFTS: ProductionShift[] = [
  "MORNING", "AFTERNOON", "EVENING", "NIGHT",
];

// ----------------------------------------------------------------------------
// Sales (Billing) module
// ----------------------------------------------------------------------------
export interface Sale {
  id: string;
  sale_date: string;
  shop_id: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  packets: number;
  packet_weight_grams: number;
  unit_price: number;
  line_total: number;
  created_at: string;
}

/** One row per bill — from the `sales_with_totals` view. Used on the Sales list page. */
export interface SaleWithTotals {
  id: string;
  sale_date: string;
  shop_id: string;
  shop_name: string;
  shop_phone: string;
  notes: string | null;
  created_at: string;
  item_count: number;
  bill_total: number;
}

/** One row per bill line — from the `sale_items_with_details` view. Used on the Dashboard. */
export interface SaleItemWithDetails {
  id: string;
  sale_id: string;
  sale_date: string;
  shop_id: string;
  shop_name: string;
  product_id: string;
  product_name: string;
  packets: number;
  packet_weight_grams: number;
  quantity_grams: number;
  unit_price: number;
  line_total: number;
  profit_margin_min: number;
  profit_margin_max: number;
  profit_low: number;
  profit_high: number;
  notes: string | null;
  created_at: string;
}
