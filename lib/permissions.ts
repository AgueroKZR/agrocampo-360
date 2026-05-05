import { COMMERCIAL_ZONE_IDS, INTERNAL_ZONE_ID } from "@/data/seed";
import type { BudgetRecord } from "@/types/budget";
import type { Customer } from "@/types/customer";
import type { Product, ProductZonePermission } from "@/types/product";
import type { SalesRecord } from "@/types/sales";
import type { User } from "@/types/user";

export function isCommercialZone(zoneId: string) {
  return (COMMERCIAL_ZONE_IDS as readonly string[]).includes(zoneId);
}

export function getVisibleZoneIds(user: User) {
  if (user.role === "Administrador") return [INTERNAL_ZONE_ID, ...COMMERCIAL_ZONE_IDS];
  if (user.role === "Supervisor") return [...COMMERCIAL_ZONE_IDS, ...(user.readOnlyZones ?? [])];
  return user.zones;
}

export function getBudgetZoneIds(user: User) {
  if (user.role === "Administrador" || user.role === "Supervisor") return [...COMMERCIAL_ZONE_IDS];
  return user.zones.filter(isCommercialZone);
}

export function canReadZone(user: User, zoneId: string) {
  return getVisibleZoneIds(user).includes(zoneId as never);
}

export function canUseZoneForOrders(user: User, zoneId: string) {
  return user.role === "Administrador" ? isCommercialZone(zoneId) : user.zones.includes(zoneId as never);
}

export function filterSalesForUser(records: SalesRecord[], user: User) {
  const zones = new Set(getVisibleZoneIds(user));
  return records.filter((record) => zones.has(record.zoneId as never));
}

export function filterBudgetForUser(records: BudgetRecord[], user: User) {
  const zones = new Set(getBudgetZoneIds(user));
  return records.filter((record) => zones.has(record.zoneId as never));
}

export function filterCustomersForUser(records: Customer[], user: User) {
  const zones = new Set(getVisibleZoneIds(user));
  return records.filter((record) => zones.has(record.zoneId as never));
}

export function getAuthorizedProductsForUser(products: Product[], permissions: ProductZonePermission[], user: User) {
  if (user.role === "Administrador") return products;
  const allowedZones = new Set(getBudgetZoneIds(user));
  const allowedProductIds = new Set(
    permissions.filter((permission) => allowedZones.has(permission.zoneId as never)).map((permission) => permission.productId)
  );
  return products.filter((product) => allowedProductIds.has(product.id));
}

export function canOrderProduct(user: User, productId: string, zoneId: string, permissions: ProductZonePermission[]) {
  if (!canUseZoneForOrders(user, zoneId)) return false;
  if (user.role === "Administrador") return true;
  return permissions.some((permission) => permission.zoneId === zoneId && permission.productId === productId);
}
