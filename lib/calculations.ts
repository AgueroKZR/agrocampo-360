import type { BudgetRecord } from "@/types/budget";
import type { SalesRecord } from "@/types/sales";
import { isCommercialZone } from "./permissions";

export function sumSales(records: SalesRecord[], year?: number) {
  return records.filter((record) => !year || record.year === year).reduce((total, record) => total + record.salesValue, 0);
}

export function sumUnits(records: SalesRecord[], year?: number) {
  return records.filter((record) => !year || record.year === year).reduce((total, record) => total + record.units, 0);
}

export function sumBudget(records: BudgetRecord[]) {
  return records.filter((record) => isCommercialZone(record.zoneId)).reduce((total, record) => total + record.budgetValue, 0);
}

export function commercialSales(records: SalesRecord[], year: number) {
  return sumSales(records.filter((record) => isCommercialZone(record.zoneId)), year);
}

export function internalSales(records: SalesRecord[], year: number) {
  return sumSales(records.filter((record) => record.zoneId === "700"), year);
}

export function variance(current: number, previous: number) {
  return {
    absolute: current - previous,
    percentage: previous > 0 ? ((current - previous) / previous) * 100 : 0
  };
}

export function commercialCompliance(salesRecords: SalesRecord[], budgetRecords: BudgetRecord[], year: number) {
  const currentSales = commercialSales(salesRecords, year);
  const currentBudget = sumBudget(budgetRecords);
  return currentBudget > 0 ? (currentSales / currentBudget) * 100 : 0;
}

export function groupByMetric<T extends Record<string, unknown>>(
  records: T[],
  key: keyof T,
  getValue: (record: T) => number,
  limit = 10
) {
  const map = new Map<string, number>();
  records.forEach((record) => {
    const name = String(record[key]);
    map.set(name, (map.get(name) ?? 0) + getValue(record));
  });
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function salesByZoneComparison(records: SalesRecord[]) {
  const zones = [...new Set(records.map((record) => record.zoneId))].sort();
  return zones.map((zone) => ({
    zone,
    venta2025: sumSales(records.filter((record) => record.zoneId === zone), 2025),
    venta2026: sumSales(records.filter((record) => record.zoneId === zone), 2026)
  }));
}

export function budgetByMonth(records: BudgetRecord[]) {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => ({
    month,
    presupuesto: sumBudget(records.filter((record) => record.month === month))
  }));
}

export function referencePrice(productId: string, zoneId: string, sourceSales: SalesRecord[] = [], sourceBudget: BudgetRecord[] = []) {
  const salesRows = sourceSales.filter((record) => record.productId === productId && record.zoneId === zoneId && record.units > 0);
  const salesUnits = salesRows.reduce((total, record) => total + record.units, 0);
  const salesValue = salesRows.reduce((total, record) => total + record.salesValue, 0);
  if (salesUnits > 0) return salesValue / salesUnits;

  const budgetRows = sourceBudget.filter((record) => record.productId === productId && record.zoneId === zoneId && record.budgetUnits > 0);
  const budgetUnits = budgetRows.reduce((total, record) => total + record.budgetUnits, 0);
  const budgetValue = budgetRows.reduce((total, record) => total + record.budgetValue, 0);
  return budgetUnits > 0 ? budgetValue / budgetUnits : 0;
}
