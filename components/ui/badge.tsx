import * as React from "react";
import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  Borrador: "bg-slate-100 text-slate-700",
  Enviado: "bg-blue-100 text-blue-700",
  Aprobado: "bg-emerald-100 text-emerald-700",
  Rechazado: "bg-red-100 text-red-700",
  Procesado: "bg-amber-100 text-amber-800",
  Anulado: "bg-zinc-200 text-zinc-700"
};

export function Badge({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn("inline-flex items-center rounded-md px-2 py-1 text-xs font-medium", tones[String(children)] ?? "bg-muted text-muted-foreground", className)} {...props}>
      {children}
    </span>
  );
}
