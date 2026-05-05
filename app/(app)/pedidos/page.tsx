import { Badge } from "@/components/ui/badge";
import { OrderForm } from "@/components/forms/order-form";
import { DataTable } from "@/components/tables/data-table";
import { orders } from "@/data/seed";
import { getUserById } from "@/lib/auth";
import { currency } from "@/lib/utils";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ user?: string }> }) {
  const params = await searchParams;
  const user = getUserById(params.user);
  const rows = orders.filter((order) => user.role !== "Vendedor" || order.sellerId === user.id);
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-semibold">Pedidos</h2><p className="text-muted-foreground">Valida clientes y productos autorizados antes de agregar lineas.</p></div>
      <OrderForm user={user} />
      <DataTable rows={rows} columns={[
        { key: "id", header: "Pedido", render: (row) => row.id },
        { key: "customer", header: "Cliente", render: (row) => row.customerName },
        { key: "zone", header: "Zona", render: (row) => row.zoneId },
        { key: "status", header: "Estado", render: (row) => <Badge>{row.status}</Badge> },
        { key: "date", header: "Fecha", render: (row) => row.createdAt },
        { key: "total", header: "Total", render: (row) => currency(row.total) }
      ]} />
    </div>
  );
}
