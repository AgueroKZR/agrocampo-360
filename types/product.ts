export type Product = {
  id: string;
  description: string;
  family: string;
  manufacturer: string;
};

export type ProductZonePermission = {
  zoneId: string;
  productId: string;
};
