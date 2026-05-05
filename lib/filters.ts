import type { SalesRecord } from "@/types/sales";

export type SalesFilters = {
  year?: number;
  month?: number;
  zoneId?: string;
  family?: string;
  manufacturer?: string;
  search?: string;
};

export function filterSales(records: SalesRecord[], filters: SalesFilters) {
  const search = filters.search?.toLowerCase().trim();
  return records.filter((record) => {
    if (filters.year && record.year !== filters.year) return false;
    if (filters.month && record.month !== filters.month) return false;
    if (filters.zoneId && record.zoneId !== filters.zoneId) return false;
    if (filters.family && record.productFamily !== filters.family) return false;
    if (filters.manufacturer && record.manufacturer !== filters.manufacturer) return false;
    if (search && !`${record.customerName} ${record.productDescription} ${record.reference}`.toLowerCase().includes(search)) return false;
    return true;
  });
}
