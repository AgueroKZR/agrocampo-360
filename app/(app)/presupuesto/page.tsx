import { DataTable } from "@/components/tables/data-table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { budget } from "@/data/seed";
import { getUserById } from "@/lib/auth";
import { filterBudgetForUser } from "@/lib/permissions";
import { currency } from "@/lib/utils";

export default async function BudgetPage({ searchParams }: { searchParams: Promise<{ user?: string }> }) {
  const params = await searchParams;
  const rows = filterBudgetForUser(budget, getUserById(params.user)).slice(0, 120);
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-semibold">Presupuesto</h2><p className="text-muted-foreground">Zona 700 queda excluida por regla comercial.</p></div>
      <div className="grid gap-3 md:grid-cols-4"><Input placeholder="Buscar producto" /><Select><option>Mes</option></Select><Select><option>Zona</option></Select><Select><option>Familia</option></Select></div>
      <DataTable rows={rows} columns={[
        { key: "month", header: "Mes", render: (row) => row.month },
        { key: "zone", header: "Zona", render: (row) => row.zoneId },
        { key: "product", header: "Producto", render: (row) => row.productDescription },
        { key: "family", header: "Familia", render: (row) => row.productFamily },
        { key: "units", header: "Unidades", render: (row) => row.budgetUnits },
        { key: "value", header: "Valor", render: (row) => currency(row.budgetValue) }
      ]} />
    </div>
  );
}
