import { ExcelLoader } from "@/components/forms/excel-loader";

export default function UploadPage() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-semibold">Carga de Excel</h2><p className="text-muted-foreground">Validacion de columnas, normalizacion y salida temporal preparada para reemplazarse por API.</p></div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ExcelLoader kind="budget" title="Presupuesto 2026" />
        <ExcelLoader kind="sales" title="Comparativo de ventas" />
      </div>
    </div>
  );
}
