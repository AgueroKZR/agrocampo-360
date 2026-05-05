"use client";

import * as XLSX from "xlsx";
import { isCommercialZoneId, isKnownSalesZoneId, normalizeBudgetRow, normalizeSalesComparativeRow } from "./normalize";
import { budgetColumns, missingColumns, salesColumns } from "./validations";

export type ExcelLoadResult = {
  rows: number;
  missingColumns: string[];
  preview: unknown[];
};

export async function parseExcelFile(file: File, kind: "budget" | "sales"): Promise<ExcelLoadResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  const headers = rows[0] ? Object.keys(rows[0]) : [];
  const required = kind === "budget" ? budgetColumns : salesColumns;
  const missing = missingColumns(headers, required);
  const salesYears = rows
    .map((row) => Number(row["Año"]))
    .filter((year) => Number.isFinite(year))
    .sort((a, b) => a - b);
  const comparativeYears = salesYears.length > 0 ? { previousYear: salesYears[0], currentYear: salesYears[salesYears.length - 1] } : undefined;
  const preview =
    missing.length > 0
      ? []
      : kind === "budget"
        ? rows.map(normalizeBudgetRow).filter((row) => isCommercialZoneId(row.zoneId)).slice(0, 8)
        : rows.flatMap((row) => normalizeSalesComparativeRow(row as never, comparativeYears)).filter((row) => isKnownSalesZoneId(row.zoneId)).slice(0, 8);

  return { rows: rows.length, missingColumns: missing, preview };
}
