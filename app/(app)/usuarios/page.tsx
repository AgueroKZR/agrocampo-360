import { DataTable } from "@/components/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { users } from "@/data/seed";

export default function UsersPage() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-semibold">Usuarios</h2><p className="text-muted-foreground">Usuarios iniciales para login simulado de desarrollo.</p></div>
      <DataTable rows={users} columns={[
        { key: "email", header: "Correo", render: (row) => row.email },
        { key: "name", header: "Nombre", render: (row) => row.name },
        { key: "role", header: "Rol", render: (row) => <Badge>{row.role}</Badge> },
        { key: "zones", header: "Zonas", render: (row) => row.zones.join(", ") },
        { key: "read", header: "Lectura", render: (row) => row.readOnlyZones?.join(", ") ?? "-" }
      ]} />
    </div>
  );
}
