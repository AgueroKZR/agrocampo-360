import { DataTable } from "@/components/tables/data-table";
import { Input } from "@/components/ui/input";
import { customers } from "@/data/seed";
import { getUserById } from "@/lib/auth";
import { filterCustomersForUser } from "@/lib/permissions";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ user?: string }> }) {
  const params = await searchParams;
  const rows = filterCustomersForUser(customers, getUserById(params.user));
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-semibold">Clientes</h2><p className="text-muted-foreground">Clientes autorizados segun zona visible.</p></div>
      <Input placeholder="Buscar cliente" className="max-w-md" />
      <DataTable rows={rows} columns={[
        { key: "id", header: "ID", render: (row) => row.id },
        { key: "name", header: "Nombre", render: (row) => row.name },
        { key: "zone", header: "Zona", render: (row) => row.zoneId },
        { key: "type", header: "Tipo", render: (row) => row.type }
      ]} />
    </div>
  );
}
