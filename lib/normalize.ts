import type { BudgetRecord } from "@/types/budget";
import type { SalesComparativeRow, SalesRecord } from "@/types/sales";

export const COMMERCIAL_ZONE_IDS = ["701", "702", "703", "704", "705", "706", "707", "708"] as const;
export const INTERNAL_ZONE_ID = "700";

export function toNumber(value: unknown) {
  if (typeof value === "number") return value;
  const parsed = Number(String(value ?? "0").replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function toMonth(value: unknown) {
  const months: Record<string, number> = {
    enero: 1,
    febrero: 2,
    marzo: 3,
    abril: 4,
    mayo: 5,
    junio: 6,
    julio: 7,
    agosto: 8,
    septiembre: 9,
    octubre: 10,
    noviembre: 11,
    diciembre: 12
  };
  if (typeof value === "number") return value;
  return months[String(value ?? "").trim().toLowerCase()] ?? toNumber(value);
}

export function toText(value: unknown) {
  return String(value ?? "").trim();
}

export function toZoneId(value: unknown) {
  const text = toText(value);
  if (!text) return "";
  const numeric = Number(text);
  return Number.isFinite(numeric) ? String(Math.trunc(numeric)) : text;
}

export function isCommercialZoneId(zoneId: string) {
  return (COMMERCIAL_ZONE_IDS as readonly string[]).includes(zoneId);
}

export function isKnownSalesZoneId(zoneId: string) {
  return zoneId === INTERNAL_ZONE_ID || isCommercialZoneId(zoneId);
}

export function normalizeBudgetRow(row: Record<string, unknown>): BudgetRecord {
  return {
    productId: toText(row.ID),
    productDescription: toText(row.DESCRIPCION),
    productFamily: toText(row.PRODUCTO) || toText(row["FAMILIA DE PRODUCTO"]),
    month: toMonth(row.MES),
    zoneId: toZoneId(row.ZONA),
    budgetUnits: toNumber(row.UNIDADES),
    budgetValue: toNumber(row.VALORES)
  };
}

export type SalesComparativeYears = {
  previousYear: number;
  currentYear: number;
};

export function normalizeSalesComparativeRow(row: SalesComparativeRow, years?: SalesComparativeYears): SalesRecord[] {
  const common = {
    transactionDate: row.TransactionDate instanceof Date ? row.TransactionDate.toISOString().slice(0, 10) : String(row.TransactionDate),
    month: toMonth(row.Mes),
    reference: toText(row.Reference),
    customerId: toText(row.CustomerID),
    customerName: toText(row.Customer_Bill_Name),
    zoneId: toZoneId(row.Customer_Type),
    productId: toText(row.ItemID),
    productDescription: toText(row.ItemDescription),
    productFamily: toText(row.CustomField4),
    manufacturer: toText(row.Category)
  };
  const rowYear = toNumber(row["Año"]);
  const currentYear = years?.currentYear ?? rowYear;
  const previousYear = years?.previousYear ?? currentYear - 1;
  return [
    { ...common, year: previousYear, units: toNumber(row.QuantityLY), salesValue: toNumber(row.VentaLY) },
    { ...common, year: currentYear, units: toNumber(row.QuantityAY), salesValue: toNumber(row.VentaAY) }
  ];
}
