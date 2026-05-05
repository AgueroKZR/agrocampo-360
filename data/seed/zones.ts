import type { Zone } from "@/types/zone";

export const COMMERCIAL_ZONE_IDS = ["701", "702", "703", "704", "705", "706", "707", "708"] as const;
export const INTERNAL_ZONE_ID = "700" as const;

export const zones: Zone[] = [
  { id: "700", name: "Venta interna", kind: "internal" },
  ...COMMERCIAL_ZONE_IDS.map((id) => ({ id, name: `Zona ${id}`, kind: "commercial" }) satisfies Zone)
];
