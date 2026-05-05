import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { COMMERCIAL_ZONE_IDS, INTERNAL_ZONE_ID } from "@/data/seed";

export default function SettingsPage() {
  const rules = [
    "Zona 700 se incluye en ventas generales.",
    "Zona 700 no participa en presupuesto ni cumplimiento comercial.",
    "Vendedores solo ven su zona y solo pueden pedir productos autorizados.",
    "Supervisores ven zonas comerciales y lectura de zona 700.",
    "Administradores ven toda la operacion."
  ];

  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-semibold">Configuracion</h2><p className="text-muted-foreground">Base del MVP para evolucionar a API y base de datos relacional.</p></div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Zonas</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><strong>Comerciales:</strong> {COMMERCIAL_ZONE_IDS.join(", ")}</p>
            <p><strong>Interna:</strong> {INTERNAL_ZONE_ID}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Reglas activas</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {rules.map((rule) => <p className="rounded-md bg-muted p-3" key={rule}>{rule}</p>)}
          </CardContent>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Ruta de migracion</CardTitle></CardHeader>
          <CardContent className="grid gap-3 text-sm md:grid-cols-3">
            <div className="rounded-md border bg-white p-4"><strong>Hoy</strong><p className="mt-2 text-muted-foreground">Excel, JSON seed y localStorage para prototipado.</p></div>
            <div className="rounded-md border bg-white p-4"><strong>API</strong><p className="mt-2 text-muted-foreground">Repositorios por modulo con contratos TypeScript y zod.</p></div>
            <div className="rounded-md border bg-white p-4"><strong>Base de datos</strong><p className="mt-2 text-muted-foreground">PostgreSQL o SQL Server con las tablas logicas definidas.</p></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
