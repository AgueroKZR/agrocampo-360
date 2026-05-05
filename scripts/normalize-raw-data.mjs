import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import XLSX from "xlsx";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "data", "raw");
const OUT_DIR = path.join(ROOT, "data", "normalized");
const COMMERCIAL_ZONE_IDS = new Set(["701", "702", "703", "704", "705", "706", "707", "708"]);
const KNOWN_SALES_ZONE_IDS = new Set(["700", ...COMMERCIAL_ZONE_IDS]);

const budgetRequiredColumns = ["ID", "DESCRIPCION", "MES", "ZONA", "UNIDADES", "VALORES"];
const salesRequiredColumns = [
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
];

function resolveRawFile(candidates) {
  const file = candidates.map((candidate) => path.join(RAW_DIR, candidate)).find(existsSync);
  if (!file) throw new Error(`No se encontro ninguno de estos archivos: ${candidates.join(", ")}`);
  return file;
}

function readWorkbook(file) {
  const workbook = XLSX.readFile(file, { cellDates: true });
  const sheets = workbook.SheetNames.map((name) => {
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { defval: "" });
    const columns = rows[0] ? Object.keys(rows[0]) : [];
    return { name, columns, rows };
  });
  return { file: path.relative(ROOT, file).replaceAll("\\", "/"), sheetNames: workbook.SheetNames, sheets };
}

function pickSheet(workbook, requiredColumns) {
  const sheet = workbook.sheets.find((candidate) => requiredColumns.every((column) => candidate.columns.includes(column)));
  if (!sheet) {
    throw new Error(`Ninguna hoja de ${workbook.file} contiene: ${requiredColumns.join(", ")}`);
  }
  return sheet;
}

function toText(value) {
  return String(value ?? "").trim();
}

function toNumber(value) {
  if (typeof value === "number") return value;
  const parsed = Number(toText(value).replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function toMonth(value) {
  const months = {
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
  return months[toText(value).toLowerCase()] ?? toNumber(value);
}

function toZoneId(value) {
  const text = toText(value);
  if (!text) return "";
  const numeric = Number(text);
  return Number.isFinite(numeric) ? String(Math.trunc(numeric)) : text;
}

function toIsoDate(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return toText(value);
}

function hasRequiredBudgetValues(record) {
  return record.productId && record.productDescription && record.month && record.zoneId && Number.isFinite(record.budgetUnits) && Number.isFinite(record.budgetValue);
}

function hasRequiredSalesValues(record) {
  return record.year && record.month && record.customerId && record.zoneId && record.productId && Number.isFinite(record.units) && Number.isFinite(record.salesValue);
}

function normalizeBudgetRows(rows) {
  const dropped = { missingRequiredValues: 0, nonCommercialZone: 0 };
  const normalized = [];

  for (const row of rows) {
    const record = {
      productId: toText(row.ID),
      productDescription: toText(row.DESCRIPCION),
      productFamily: toText(row.PRODUCTO) || toText(row["FAMILIA DE PRODUCTO"]),
      month: toMonth(row.MES),
      zoneId: toZoneId(row.ZONA),
      budgetUnits: toNumber(row.UNIDADES),
      budgetValue: toNumber(row.VALORES)
    };

    if (!hasRequiredBudgetValues(record)) {
      dropped.missingRequiredValues += 1;
      continue;
    }

    if (!COMMERCIAL_ZONE_IDS.has(record.zoneId)) {
      dropped.nonCommercialZone += 1;
      continue;
    }

    normalized.push(record);
  }

  return { normalized, dropped };
}

function normalizeSalesRows(rows) {
  const dropped = { missingRequiredValues: 0, unknownZone: 0 };
  const normalized = [];
  const years = [...new Set(rows.map((row) => toNumber(row["Año"])).filter((year) => year > 0))].sort((a, b) => a - b);
  const previousYear = years[0];
  const currentYear = years[years.length - 1];

  for (const row of rows) {
    const common = {
      transactionDate: toIsoDate(row.TransactionDate),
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
    const records = [
      { ...common, year: previousYear, units: toNumber(row.QuantityLY), salesValue: toNumber(row.VentaLY) },
      { ...common, year: currentYear, units: toNumber(row.QuantityAY), salesValue: toNumber(row.VentaAY) }
    ];

    for (const record of records) {
      if (!hasRequiredSalesValues(record)) {
        dropped.missingRequiredValues += 1;
        continue;
      }

      if (!KNOWN_SALES_ZONE_IDS.has(record.zoneId)) {
        dropped.unknownZone += 1;
        continue;
      }

      normalized.push(record);
    }
  }

  return { normalized, dropped, years: { previousYear, currentYear } };
}

function deriveCustomers(sales) {
  const customers = new Map();
  for (const row of sales) {
    if (!customers.has(row.customerId)) {
      customers.set(row.customerId, {
        id: row.customerId,
        name: row.customerName,
        zoneId: row.zoneId,
        type: ""
      });
    }
  }
  return [...customers.values()].sort((a, b) => a.id.localeCompare(b.id));
}

function deriveProducts(sales, budget) {
  const products = new Map();
  const upsert = ({ productId, productDescription, productFamily, manufacturer = "" }) => {
    if (!productId) return;
    const existing = products.get(productId) ?? { id: productId, description: "", family: "", manufacturer: "" };
    products.set(productId, {
      id: productId,
      description: existing.description || productDescription,
      family: existing.family || productFamily,
      manufacturer: existing.manufacturer || manufacturer
    });
  };

  sales.forEach(upsert);
  budget.forEach(upsert);
  return [...products.values()].sort((a, b) => a.id.localeCompare(b.id));
}

function deriveProductZonePermissions(sales, budget) {
  const permissions = new Set();
  for (const row of sales) {
    if (COMMERCIAL_ZONE_IDS.has(row.zoneId)) permissions.add(`${row.zoneId}\t${row.productId}`);
  }
  for (const row of budget) {
    permissions.add(`${row.zoneId}\t${row.productId}`);
  }
  return [...permissions]
    .map((key) => {
      const [zoneId, productId] = key.split("\t");
      return { zoneId, productId };
    })
    .sort((a, b) => a.zoneId.localeCompare(b.zoneId) || a.productId.localeCompare(b.productId));
}

function writeJson(name, data) {
  writeFileSync(path.join(OUT_DIR, name), `${JSON.stringify(data)}\n`);
}

const budgetWorkbook = readWorkbook(resolveRawFile(["PPTO2026_plataforma.xlsx"]));
const salesWorkbook = readWorkbook(resolveRawFile(["comparativo_de_ventas.xlsx", "comparativo de ventas.xlsx"]));
const budgetSheet = pickSheet(budgetWorkbook, budgetRequiredColumns);
const salesSheet = pickSheet(salesWorkbook, salesRequiredColumns);
const budgetResult = normalizeBudgetRows(budgetSheet.rows);
const salesResult = normalizeSalesRows(salesSheet.rows);
const customers = deriveCustomers(salesResult.normalized);
const products = deriveProducts(salesResult.normalized, budgetResult.normalized);
const productZonePermissions = deriveProductZonePermissions(salesResult.normalized, budgetResult.normalized);

mkdirSync(OUT_DIR, { recursive: true });
writeJson("budget.json", budgetResult.normalized);
writeJson("sales.json", salesResult.normalized);
writeJson("customers.json", customers);
writeJson("products.json", products);
writeJson("product-zone-permissions.json", productZonePermissions);
writeJson("manifest.json", {
  generatedAt: new Date().toISOString(),
  sources: [
    {
      file: budgetWorkbook.file,
      sheets: budgetWorkbook.sheets.map(({ name, columns, rows }) => ({ name, columns, rows: rows.length })),
      selectedSheet: budgetSheet.name,
      requiredColumns: budgetRequiredColumns,
      optionalColumns: ["PRODUCTO", "FAMILIA DE PRODUCTO"],
      outputRows: budgetResult.normalized.length,
      droppedRows: budgetResult.dropped
    },
    {
      file: salesWorkbook.file,
      sheets: salesWorkbook.sheets.map(({ name, columns, rows }) => ({ name, columns, rows: rows.length })),
      selectedSheet: salesSheet.name,
      requiredColumns: salesRequiredColumns,
      outputRows: salesResult.normalized.length,
      droppedRows: salesResult.dropped,
      comparativeYears: salesResult.years
    }
  ],
  derivedRows: {
    customers: customers.length,
    products: products.length,
    productZonePermissions: productZonePermissions.length
  },
  rules: {
    internalZone: "700",
    commercialZones: [...COMMERCIAL_ZONE_IDS],
    budgetExcludesInternalZone: true,
    complianceExcludesInternalZone: true
  }
});

console.log(`Presupuesto normalizado: ${budgetResult.normalized.length} filas`);
console.log(`Ventas normalizadas: ${salesResult.normalized.length} filas`);
console.log(`Clientes derivados: ${customers.length}`);
console.log(`Productos derivados: ${products.length}`);
