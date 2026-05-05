export type SalesRecord = {
  year: number;
  transactionDate: string;
  month: number;
  reference: string;
  customerId: string;
  customerName: string;
  zoneId: string;
  productId: string;
  productDescription: string;
  productFamily: string;
  manufacturer: string;
  units: number;
  salesValue: number;
};

export type SalesComparativeRow = {
  TransactionDate: string | number | Date;
  Mes: string | number;
  "Año": string | number;
  Reference: string;
  CustomerID: string;
  Customer_Bill_Name: string;
  Customer_Type: string | number;
  ItemID: string;
  ItemDescription: string;
  CustomField4: string;
  Category: string;
  QuantityLY: string | number;
  VentaLY: string | number;
  QuantityAY: string | number;
  VentaAY: string | number;
};
