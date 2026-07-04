import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/**
 * All weights are stored in the database in GRAMS (integer-safe, no float issues).
 * These helpers convert between the stored value and the unit the user picked.
 */
export function toGrams(value: number, unit: "KG" | "GM"): number {
  return unit === "KG" ? Math.round(value * 1000) : Math.round(value);
}

export function fromGrams(grams: number, unit: "KG" | "GM"): number {
  return unit === "KG" ? grams / 1000 : grams;
}

/** Pick the friendliest display unit for a gram value (e.g. 5000 -> "5 KG") */
export function displayWeight(grams: number): string {
  if (grams >= 1000 && grams % 1000 === 0) {
    return `${grams / 1000} KG`;
  }
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(2)} KG`;
  }
  return `${grams} GM`;
}

export function slugifyPhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}
