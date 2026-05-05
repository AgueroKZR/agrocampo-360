"use client";

import { FileSpreadsheet, Upload } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { parseExcelFile, type ExcelLoadResult } from "@/lib/excel";

export function ExcelLoader({ kind, title }: { kind: "budget" | "sales"; title: string }) {
  const [result, setResult] = useState<ExcelLoadResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setError(null);
    try {
      const parsed = await parseExcelFile(file, kind);
      setResult(parsed);
      localStorage.setItem(`agrocampo-${kind}-preview`, JSON.stringify(parsed.preview));
    } catch {
      setError("No se pudo procesar el archivo. Verifique que sea un Excel valido.");
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><FileSpreadsheet className="h-5 w-5 text-emerald-700" />{title}</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed bg-muted/50 p-6 text-center">
          <Upload className="mb-2 h-6 w-6 text-emerald-700" />
          <span className="text-sm font-medium">Seleccionar archivo Excel</span>
          <input className="sr-only" type="file" accept=".xlsx,.xls" onChange={(event) => onFile(event.target.files?.[0])} />
        </label>
        {error ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        {result ? (
          <div className="space-y-2 text-sm">
            <p><strong>Filas procesadas:</strong> {result.rows}</p>
            {result.missingColumns.length > 0 ? (
              <p className="rounded-md bg-amber-50 p-3 text-amber-800">Columnas faltantes: {result.missingColumns.join(", ")}</p>
            ) : (
              <p className="rounded-md bg-emerald-50 p-3 text-emerald-800">Validacion correcta. Vista previa guardada en localStorage.</p>
            )}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
