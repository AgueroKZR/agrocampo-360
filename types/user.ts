import type { ZoneId } from "./zone";

export type Role = "Administrador" | "Supervisor" | "Vendedor";

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  zones: ZoneId[];
  readOnlyZones?: ZoneId[];
};
