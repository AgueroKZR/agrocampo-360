import salesRows from "@/data/normalized/sales.json";
import type { SalesRecord } from "@/types/sales";

export const sales = salesRows as SalesRecord[];
