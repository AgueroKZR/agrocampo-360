"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { currency } from "@/lib/utils";
import type { SalesRecord } from "@/types/sales";

type SalesResponse = {
  rows: SalesRecord[];
  filteredCount: number;
  totalUnits: number;
  totalValue: number;
  limit: number;
  options: {
    years: number[];
    months: number[];
    zones: string[];
    manufacturers: string[];
  };
};

const emptyResponse: SalesResponse = {
  rows: [],
  filteredCount: 0,
  totalUnits: 0,
  totalValue: 0,
  limit: 300,
  options: { years: [], months: [], zones: [], manufacturers: [] }
};

export function SalesBrowser({ userId }: { userId?: string }) {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [zone, setZone] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [data, setData] = useState<SalesResponse>(emptyResponse);
  const [isLoading, setIsLoading] = useState(true);

  const apiUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (userId) params.set("user", userId);
    if (query.trim()) params.set("q", query.trim());
    if (year) params.set("year", year);
    if (month) params.set("month", month);
    if (zone) params.set("zone", zone);
    if (manufacturer) params.set("manufacturer", manufacturer);
    return `/api/sales?${params.toString()}`;
  }, [manufacturer, month, query, userId, year, zone]);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    fetch(apiUrl, { signal: controller.signal })
      .then((response) => response.json() as Promise<SalesResponse>)
      .then((payload) => setData(payload))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setData(emptyResponse);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [apiUrl]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-5">
        <Input
          aria-label="Buscar ventas"
          placeholder="Buscar cliente, producto, referencia o ID"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Select aria-label="Filtrar por año" value={year} onChange={(event) => setYear(event.target.value)}>
          <option value="">Año</option>
          {data.options.years.map((item) => <option key={item} value={item}>{item}</option>)}
        </Select>
        <Select aria-label="Filtrar por mes" value={month} onChange={(event) => setMonth(event.target.value)}>
          <option value="">Mes</option>
          {data.options.months.map((item) => <option key={item} value={item}>{item}</option>)}
        </Select>
        <Select aria-label="Filtrar por zona" value={zone} onChange={(event) => setZone(event.target.value)}>
          <option value="">Zona</option>
          {data.options.zones.map((item) => <option key={item} value={item}>{item}</option>)}
        </Select>
        <Select aria-label="Filtrar por fabricante" value={manufacturer} onChange={(event) => setManufacturer(event.target.value)}>
          <option value="">Fabricante</option>
          {data.options.manufacturers.map((item) => <option key={item}>{item}</option>)}
        </Select>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">Registros filtrados</p><p className="text-xl font-semibold">{data.filteredCount.toLocaleString("es-PA")}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">Unidades</p><p className="text-xl font-semibold">{data.totalUnits.toLocaleString("es-PA")}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs uppercase text-muted-foreground">Venta</p><p className="text-xl font-semibold">{currency(data.totalValue)}</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[1280px] text-sm">
            <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-semibold">Fecha</th>
                <th className="px-4 py-3 font-semibold">Referencia</th>
                <th className="px-4 py-3 font-semibold">Año</th>
                <th className="px-4 py-3 font-semibold">Mes</th>
                <th className="px-4 py-3 font-semibold">Zona</th>
                <th className="px-4 py-3 font-semibold">Cliente</th>
                <th className="px-4 py-3 font-semibold">Producto</th>
                <th className="px-4 py-3 font-semibold">Familia</th>
                <th className="px-4 py-3 font-semibold">Fabricante</th>
                <th className="px-4 py-3 text-right font-semibold">Unidades</th>
                <th className="px-4 py-3 text-right font-semibold">Venta</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.rows.map((row, index) => (
                <tr className="bg-white hover:bg-emerald-50/60" key={`${row.reference}-${row.productId}-${row.year}-${index}`}>
                  <td className="whitespace-nowrap px-4 py-3">{row.transactionDate}</td>
                  <td className="whitespace-nowrap px-4 py-3">{row.reference}</td>
                  <td className="px-4 py-3">{row.year}</td>
                  <td className="px-4 py-3">{row.month}</td>
                  <td className="px-4 py-3">{row.zoneId}</td>
                  <td className="px-4 py-3"><span className="font-medium">{row.customerName}</span><br /><span className="text-xs text-muted-foreground">{row.customerId}</span></td>
                  <td className="px-4 py-3"><span className="font-medium">{row.productDescription}</span><br /><span className="text-xs text-muted-foreground">{row.productId}</span></td>
                  <td className="px-4 py-3">{row.productFamily}</td>
                  <td className="px-4 py-3">{row.manufacturer}</td>
                  <td className="px-4 py-3 text-right">{row.units.toLocaleString("es-PA")}</td>
                  <td className="px-4 py-3 text-right">{currency(row.salesValue)}</td>
                </tr>
              ))}
              {data.rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-muted-foreground" colSpan={11}>
                    {isLoading ? "Cargando ventas..." : "Sin resultados para los filtros actuales."}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <p className="text-sm text-muted-foreground">
        Mostrando {data.rows.length.toLocaleString("es-PA")} de {data.filteredCount.toLocaleString("es-PA")} registros filtrados.
      </p>
    </div>
  );
}
