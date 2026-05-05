import { Boxes, Building2, ChartNoAxesCombined, CircleDollarSign, ClipboardList, Target, TrendingUp, WalletCards } from "lucide-react";
import { BarMetricChart, ComparisonChart } from "@/components/charts/metric-chart";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { budget, customers, orders, productZonePermissions, products, sales } from "@/data/seed";
import { getUserById } from "@/lib/auth";
import { budgetByMonth, commercialCompliance, commercialSales, groupByMetric, internalSales, salesByZoneComparison, sumBudget, sumSales, variance } from "@/lib/calculations";
import { filterBudgetForUser, filterSalesForUser, getAuthorizedProductsForUser, isCommercialZone } from "@/lib/permissions";
import { currency, percent } from "@/lib/utils";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ user?: string }> }) {
  const params = await searchParams;
  const user = getUserById(params.user);
  const visibleSales = filterSalesForUser(sales, user);
  const visibleBudget = filterBudgetForUser(budget, user);
  const current = sumSales(visibleSales, 2026);
  const previous = sumSales(visibleSales, 2025);
  const delta = variance(current, previous);
  const compliance = commercialCompliance(visibleSales, visibleBudget, 2026);
  const authorizedProducts = getAuthorizedProductsForUser(products, productZonePermissions, user);
  const zoneCustomers = customers.filter((customer) => user.role !== "Vendedor" || user.zones.includes(customer.zoneId as never));
  const userOrders = orders.filter((order) => user.role !== "Vendedor" || order.sellerId === user.id);

  const topProducts = groupByMetric(visibleSales.filter((row) => row.year === 2026), "productDescription", (row) => row.salesValue, 10);
  const topManufacturers = groupByMetric(visibleSales.filter((row) => row.year === 2026), "manufacturer", (row) => row.salesValue, 8);
  const topZoneCompliance = [...new Set(visibleBudget.map((row) => row.zoneId))]
    .filter(isCommercialZone)
    .map((zoneId) => {
      const zoneSales = visibleSales
        .filter((row) => row.year === 2026 && row.zoneId === zoneId)
        .reduce((total, row) => total + row.salesValue, 0);
      const zoneBudget = visibleBudget
        .filter((row) => row.zoneId === zoneId)
        .reduce((total, row) => total + row.budgetValue, 0);
      return {
        name: `Zona ${zoneId}`,
        value: zoneBudget > 0 ? (zoneSales / zoneBudget) * 100 : 0,
        sales: zoneSales,
        budget: zoneBudget
      };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  if (user.role === "Vendedor") {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">Dashboard vendedor</h2>
          <p className="text-muted-foreground">Zona {user.zones.join(", ")} con clientes, presupuesto y pedidos autorizados.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard title="Mi zona" value={user.zones.join(", ")} icon={Target} detail="Acceso comercial limitado" />
          <KpiCard title="Mi venta 2026" value={currency(current)} icon={CircleDollarSign} />
          <KpiCard title="Mi venta 2025" value={currency(previous)} icon={TrendingUp} detail={`${currency(delta.absolute)} | ${percent(delta.percentage)}`} />
          <KpiCard title="Mi cumplimiento" value={percent(compliance)} icon={WalletCards} detail={`Presupuesto ${currency(sumBudget(visibleBudget))}`} />
          <KpiCard title="Mis clientes" value={String(zoneCustomers.length)} icon={Building2} />
          <KpiCard title="Productos autorizados" value={String(authorizedProducts.length)} icon={Boxes} />
          <KpiCard title="Mis pedidos" value={String(userOrders.length)} icon={ClipboardList} />
          <KpiCard title="Familias principales" value={String(new Set(authorizedProducts.map((item) => item.family)).size)} icon={ChartNoAxesCombined} />
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <BarMetricChart title="Mis 10 productos mas vendidos" data={topProducts} />
          <BarMetricChart title="Mis familias principales" data={groupByMetric(visibleSales.filter((row) => row.year === 2026), "productFamily", (row) => row.salesValue, 6)} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Dashboard ejecutivo</h2>
        <p className="text-muted-foreground">Ventas generales incluyen zona 700; presupuesto y cumplimiento excluyen venta interna.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Venta total 2026 YTD" value={currency(current)} icon={CircleDollarSign} />
        <KpiCard title="Venta comercial 2026" value={currency(commercialSales(visibleSales, 2026))} icon={TrendingUp} />
        <KpiCard title="Venta interna zona 700" value={currency(internalSales(visibleSales, 2026))} icon={Building2} />
        <KpiCard title="Venta 2025 YTD" value={currency(previous)} icon={ChartNoAxesCombined} detail={`${currency(delta.absolute)} | ${percent(delta.percentage)}`} />
        <KpiCard title="Presupuesto comercial" value={currency(sumBudget(visibleBudget))} icon={WalletCards} />
        <KpiCard title="Cumplimiento comercial" value={percent(compliance)} icon={Target} detail="Excluye zona 700" />
        <KpiCard title="Top clientes" value={String(new Set(visibleSales.map((item) => item.customerId)).size)} icon={Building2} />
        <KpiCard title="Pedidos activos" value={String(orders.length)} icon={ClipboardList} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ComparisonChart title="2025 vs 2026 por zona" data={salesByZoneComparison(visibleSales)} />
        <BarMetricChart title="Presupuesto mensual" data={budgetByMonth(visibleBudget).map((row) => ({ name: `M${row.month}`, value: row.presupuesto }))} />
        <BarMetricChart title="Top fabricantes" data={topManufacturers} />
        <BarMetricChart title="Top 10 productos mas vendidos" data={topProducts} />
      </div>
      <Card>
        <CardHeader><CardTitle>Top 5 zonas por cumplimiento</CardTitle></CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-2 xl:grid-cols-5">
          {topZoneCompliance.map((row) => (
            <div className="rounded-md border bg-white p-3" key={row.name}>
              <p className="text-sm font-medium">{row.name}</p>
              <p className="text-lg font-semibold">{percent(row.value)}</p>
              <p className="text-xs text-muted-foreground">{currency(row.sales)} / {currency(row.budget)}</p>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Top clientes</CardTitle></CardHeader>
        <CardContent className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          {groupByMetric(visibleSales.filter((row) => row.year === 2026), "customerName", (row) => row.salesValue, 8).map((row) => (
            <div className="rounded-md border bg-white p-3" key={row.name}>
              <p className="text-sm font-medium">{row.name}</p>
              <p className="text-sm text-muted-foreground">{currency(row.value)}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
