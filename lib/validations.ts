import { z } from "zod";

export const budgetColumns = ["ID", "DESCRIPCION", "MES", "ZONA", "UNIDADES", "VALORES"] as const;
export const budgetOptionalColumns = ["PRODUCTO", "FAMILIA DE PRODUCTO"] as const;
export const salesColumns = [
  "TransactionDate",
  "Mes",
  "Año",
  "Reference",
  "CustomerID",
  "Customer_Bill_Name",
  "Customer_Type",
  "ItemID",
  "ItemDescription",
  "CustomField4",
  "Category",
  "QuantityLY",
  "VentaLY",
  "QuantityAY",
  "VentaAY"
] as const;

export const budgetRowSchema = z.object(Object.fromEntries(budgetColumns.map((column) => [column, z.unknown()])) as Record<(typeof budgetColumns)[number], z.ZodUnknown>);
export const salesRowSchema = z.object(Object.fromEntries(salesColumns.map((column) => [column, z.unknown()])) as Record<(typeof salesColumns)[number], z.ZodUnknown>);

export function missingColumns(headers: string[], required: readonly string[]) {
  const existing = new Set(headers);
  return required.filter((column) => !existing.has(column));
}
