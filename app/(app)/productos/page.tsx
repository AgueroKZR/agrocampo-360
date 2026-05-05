import { DataTable } from "@/components/tables/data-table";
import { Input } from "@/components/ui/input";
import { products, productZonePermissions } from "@/data/seed";
import { getUserById } from "@/lib/auth";
import { getAuthorizedProductsForUser } from "@/lib/permissions";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ user?: string }> }) {
  const params = await searchParams;
  const user = getUserById(params.user);
  const rows = getAuthorizedProductsForUser(products, productZonePermissions, user);
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-semibold">Productos</h2><p className="text-muted-foreground">Catalogo filtrado por autorizaciones comerciales.</p></div>
      <Input placeholder="Buscar producto, familia o fabricante" className="max-w-md" />
      <DataTable rows={rows} columns={[
        { key: "id", header: "ID", render: (row) => row.id },
        { key: "description", header: "Descripcion", render: (row) => row.description },
        { key: "family", header: "Familia", render: (row) => row.family },
        { key: "manufacturer", header: "Fabricante", render: (row) => row.manufacturer }
      ]} />
    </div>
  );
}
