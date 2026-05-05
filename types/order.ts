export type OrderStatus = "Borrador" | "Enviado" | "Aprobado" | "Rechazado" | "Procesado" | "Anulado";

export type OrderLine = {
  id: string;
  productId: string;
  productDescription: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type Order = {
  id: string;
  customerId: string;
  customerName: string;
  zoneId: string;
  sellerId: string;
  status: OrderStatus;
  createdAt: string;
  lines: OrderLine[];
  total: number;
};
