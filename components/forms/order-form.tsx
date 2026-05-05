"use client";

import { Plus, Send, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { customers, productZonePermissions, products } from "@/data/seed";
import { referencePrice } from "@/lib/calculations";
import { canOrderProduct, filterCustomersForUser, getAuthorizedProductsForUser } from "@/lib/permissions";
import { currency } from "@/lib/utils";
import type { OrderLine } from "@/types/order";
import type { User } from "@/types/user";

export function OrderForm({ user }: { user: User }) {
  const allowedCustomers = useMemo(() => filterCustomersForUser(customers, user).filter((customer) => customer.zoneId !== "700"), [user]);
  const allowedProducts = useMemo(() => getAuthorizedProductsForUser(products, productZonePermissions, user), [user]);
  const [customerId, setCustomerId] = useState(allowedCustomers[0]?.id ?? "");
  const [productId, setProductId] = useState(allowedProducts[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [lines, setLines] = useState<OrderLine[]>([]);
  const customer = allowedCustomers.find((item) => item.id === customerId);
  const zoneId = customer?.zoneId ?? user.zones[0] ?? "701";
  const total = lines.reduce((sum, line) => sum + line.total, 0);

  function addLine() {
    const product = allowedProducts.find((item) => item.id === productId);
    if (!product || !canOrderProduct(user, product.id, zoneId, productZonePermissions)) return;
    const unitPrice = referencePrice(product.id, zoneId);
    setLines((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        productId: product.id,
        productDescription: product.description,
        quantity,
        unitPrice,
        total: quantity * unitPrice
      }
    ]);
  }

  return (
    <Card>
      <CardHeader><CardTitle>Crear pedido</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 lg:grid-cols-[1.2fr_1.2fr_0.6fr_auto]">
          <Select value={customerId} onChange={(event) => setCustomerId(event.target.value)}>
            {allowedCustomers.map((item) => <option key={item.id} value={item.id}>{item.name} | Zona {item.zoneId}</option>)}
          </Select>
          <Select value={productId} onChange={(event) => setProductId(event.target.value)}>
            {allowedProducts.map((item) => <option key={item.id} value={item.id}>{item.description}</option>)}
          </Select>
          <Input min={1} type="number" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
          <Button onClick={addLine}><Plus className="h-4 w-4" />Agregar</Button>
        </div>
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
              <tr><th className="px-4 py-3">Producto</th><th>Cantidad</th><th>Precio ref.</th><th>Total</th><th /></tr>
            </thead>
            <tbody className="divide-y bg-white">
              {lines.map((line) => (
                <tr key={line.id}>
                  <td className="px-4 py-3">{line.productDescription}</td>
                  <td>{line.quantity}</td>
                  <td>{currency(line.unitPrice)}</td>
                  <td>{currency(line.total)}</td>
                  <td><Button aria-label="Remover linea" variant="ghost" size="icon" onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))}><Trash2 className="h-4 w-4" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-semibold">Total {currency(total)}</p>
          <div className="flex gap-2">
            <Button variant="secondary">Guardar borrador</Button>
            <Button><Send className="h-4 w-4" />Enviar pedido</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
