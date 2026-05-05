import productZonePermissionRows from "@/data/normalized/product-zone-permissions.json";
import productRows from "@/data/normalized/products.json";
import type { Product, ProductZonePermission } from "@/types/product";

export const products = productRows as Product[];
export const productZonePermissions = productZonePermissionRows as ProductZonePermission[];
