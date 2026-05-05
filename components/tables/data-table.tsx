import { Card, CardContent } from "@/components/ui/card";

type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
};

export function DataTable<T>({ columns, rows }: { columns: Column<T>[]; rows: T[] }) {
  return (
    <Card>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
            <tr>{columns.map((column) => <th className="px-4 py-3 font-semibold" key={column.key}>{column.header}</th>)}</tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row, index) => (
              <tr className="bg-white hover:bg-emerald-50/60" key={index}>
                {columns.map((column) => <td className="px-4 py-3" key={column.key}>{column.render(row)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
