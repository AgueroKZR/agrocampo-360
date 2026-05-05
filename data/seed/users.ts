import type { User } from "@/types/user";
import { COMMERCIAL_ZONE_IDS, INTERNAL_ZONE_ID } from "./zones";

export const users: User[] = [
  {
    id: "u-admin",
    email: "admin@agrocampo.com.pa",
    name: "Administración",
    role: "Administrador",
    zones: [INTERNAL_ZONE_ID, ...COMMERCIAL_ZONE_IDS]
  },
  {
    id: "u-supervisor",
    email: "supervisor@agrocampo.com.pa",
    name: "Supervisor Comercial",
    role: "Supervisor",
    zones: [...COMMERCIAL_ZONE_IDS],
    readOnlyZones: [INTERNAL_ZONE_ID]
  },
  ...COMMERCIAL_ZONE_IDS.map((zoneId) => ({
    id: `u-${zoneId}`,
    email: `${zoneId}@agrocampo.com.pa`,
    name: `Vendedor ${zoneId}`,
    role: "Vendedor" as const,
    zones: [zoneId]
  }))
];
