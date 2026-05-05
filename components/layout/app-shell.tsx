"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  Boxes,
  Building2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  LayoutDashboard,
  Settings,
  ShoppingCart,
  Users,
  WalletCards
} from "lucide-react";
import { useMemo, useState } from "react";
import { users } from "@/data/seed";
import { getUserById } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/ventas", label: "Ventas", icon: BarChart3 },
  { href: "/presupuesto", label: "Presupuesto", icon: WalletCards },
  { href: "/productos", label: "Productos", icon: Boxes },
  { href: "/clientes", label: "Clientes", icon: Building2 },
  { href: "/pedidos", label: "Pedidos", icon: ShoppingCart },
  { href: "/usuarios", label: "Usuarios", icon: Users },
  { href: "/carga", label: "Carga Excel", icon: FileSpreadsheet },
  { href: "/configuracion", label: "Configuracion", icon: Settings }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = getUserById(searchParams.get("user"));
  const [collapsed, setCollapsed] = useState(false);
  const query = useMemo(() => `?user=${user.id}`, [user.id]);

  return (
    <div className="min-h-screen">
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden border-r bg-white/95 backdrop-blur lg:block", collapsed ? "w-20" : "w-72")}>
        <div className="flex h-16 items-center justify-between border-b px-4">
          <Link href={`/dashboard${query}`} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary font-bold text-primary-foreground">A</span>
            {!collapsed ? <span className="text-lg font-semibold">Agrocampo 360</span> : null}
          </Link>
          <Button aria-label="Contraer menu" size="icon" variant="ghost" onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
        <nav className="space-y-1 p-3">
          {nav.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                href={`${item.href}${query}`}
                key={item.href}
                className={cn("flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium text-slate-700 hover:bg-muted", active && "bg-emerald-100 text-emerald-800")}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed ? item.label : null}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className={cn("transition-all lg:pl-72", collapsed && "lg:pl-20")}>
        <header className="sticky top-0 z-20 border-b bg-white/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-medium uppercase text-emerald-700">{user.role}</p>
              <h1 className="text-xl font-semibold">Centro comercial interno</h1>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select
                aria-label="Seleccionar usuario"
                value={user.id}
                onChange={(event) => router.push(`${pathname}?user=${event.target.value}`)}
                className="min-w-64"
              >
                {users.map((option) => <option key={option.id} value={option.id}>{option.email}</option>)}
              </Select>
            </div>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto lg:hidden">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <Link href={`${item.href}${query}`} key={item.href} className={cn("flex h-10 items-center gap-2 rounded-md px-3 text-sm", pathname === item.href ? "bg-primary text-primary-foreground" : "bg-muted")}>
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </header>
        <section className="px-4 py-6 md:px-8">{children}</section>
      </main>
    </div>
  );
}
