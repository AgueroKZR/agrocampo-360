import { SalesBrowser } from "@/components/sales/sales-browser";
export default async function SalesPage({ searchParams }: { searchParams: Promise<{ user?: string }> }) {
  const params = await searchParams;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold">Ventas</h2>
        <p className="text-muted-foreground">Tabla normalizada vertical desde comparativo 2025/2026.</p>
      </div>
      <SalesBrowser userId={params.user} />
    </div>
  );
}
