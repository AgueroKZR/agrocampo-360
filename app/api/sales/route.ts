import { NextResponse } from "next/server";
import { sales } from "@/data/seed";
import { getUserById } from "@/lib/auth";
import { filterSalesForUser } from "@/lib/permissions";
import type { SalesRecord } from "@/types/sales";

const MAX_VISIBLE_ROWS = 300;

function uniqueSorted<T extends string | number>(values: T[]) {
  return [...new Set(values)].sort((a, b) => String(a).localeCompare(String(b), "es", { numeric: true }));
}

function matchesSearch(row: SalesRecord, query: string) {
  if (!query) return true;
  const haystack = [
    row.reference,
    row.customerId,
    row.customerName,
    row.zoneId,
    row.productId,
    row.productDescription,
    row.productFamily,
    row.manufacturer
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const user = getUserById(params.get("user") ?? undefined);
  const visibleRows = filterSalesForUser(sales, user);
  const query = (params.get("q") ?? "").trim().toLowerCase();
  const year = params.get("year") ?? "";
  const month = params.get("month") ?? "";
  const zone = params.get("zone") ?? "";
  const manufacturer = params.get("manufacturer") ?? "";

  const filteredRows = visibleRows.filter((row) => {
    if (year && row.year !== Number(year)) return false;
    if (month && row.month !== Number(month)) return false;
    if (zone && row.zoneId !== zone) return false;
    if (manufacturer && row.manufacturer !== manufacturer) return false;
    return matchesSearch(row, query);
  });

  return NextResponse.json({
    rows: filteredRows.slice(0, MAX_VISIBLE_ROWS),
    filteredCount: filteredRows.length,
    totalUnits: filteredRows.reduce((sum, row) => sum + row.units, 0),
    totalValue: filteredRows.reduce((sum, row) => sum + row.salesValue, 0),
    limit: MAX_VISIBLE_ROWS,
    options: {
      years: uniqueSorted(visibleRows.map((row) => row.year)),
      months: uniqueSorted(visibleRows.map((row) => row.month)),
      zones: uniqueSorted(visibleRows.map((row) => row.zoneId)),
      manufacturers: uniqueSorted(visibleRows.map((row) => row.manufacturer).filter(Boolean))
    }
  });
}
