import type { Meta, StoryObj } from "@storybook/react-vite";
import { Users } from "lucide-react";
import { useState } from "react";
import { Badge, Button } from "@/components/atoms";
import { EmptyState } from "@/components/molecules";
import { useCopy } from "@/docs/locale";
import { inViewport } from "@/docs/viewports";
import { DataTable, type DataTableColumn } from "./DataTable";

type Person = { id: string; name: string; email: string; role: string; active: boolean };
const PEOPLE: Person[] = [
  ["Ana Martínez", "Administrador"], ["Bruno Díaz", "Editor"], ["Carla Gómez", "Vendedor"], ["Diego Herrera", "Gerente"], ["Elena Ruiz", "Cliente"], ["Fernando López", "—"],
  ["Gabriela Sosa", "Vendedor"], ["Hugo Paz", "Vendedor"], ["Irene Vidal", "Vendedor"], ["Jorge Ramos", "Editor"], ["Karla Núñez", "Gerente"], ["Luis Ortega", "Vendedor"],
].map(([name, role], index) => ({ id: `p${index}`, name: name!, email: `${name!.split(" ")[0]!.toLowerCase()}@example.com`, role: role!, active: index % 5 !== 4 }));

type DemoProps = { selectable?: boolean; actions?: boolean; empty?: boolean; sticky?: boolean };

function Demo({ selectable = false, actions = false, empty = false, sticky = false }: DemoProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const text = useCopy({
    es: {
      label: "Personas", name: "Nombre", email: "Correo", role: "Rol", status: "Estado", active: "Activo", suspended: "Suspendido", open: "Abrir", suspend: "Suspender", emptyTitle: "Todavía no hay personas",
      copy: { sortBy: (h: string) => `Ordenar por ${h}`, pagination: "Paginación", page: (a: number, b: number, t: number) => `${a}–${b} de ${t}`, previous: "Anterior", next: "Siguiente", selectAll: "Seleccionar todo en esta página", selectRow: (n: string) => `Seleccionar ${n}`, selected: (n: number) => `${n} seleccionados`, actions: "Acciones" },
    },
    en: {
      label: "People", name: "Name", email: "Email", role: "Role", status: "Status", active: "Active", suspended: "Suspended", open: "Open", suspend: "Suspend", emptyTitle: "No people yet",
      copy: { sortBy: (h: string) => `Sort by ${h}`, pagination: "Pagination", page: (a: number, b: number, t: number) => `${a}–${b} of ${t}`, previous: "Previous", next: "Next", selectAll: "Select all on this page", selectRow: (n: string) => `Select ${n}`, selected: (n: number) => `${n} selected`, actions: "Actions" },
    },
  });
  const columns: DataTableColumn<Person>[] = [
    { id: "name", header: text.name, cell: (row) => <span className="font-medium">{row.name}</span>, sortValue: (row) => row.name },
    { id: "email", header: text.email, cell: (row) => row.email, sortValue: (row) => row.email },
    { id: "role", header: text.role, cell: (row) => row.role, sortValue: (row) => row.role },
    { id: "status", header: text.status, cell: (row) => <Badge tone={row.active ? "ok" : "bad"}>{row.active ? text.active : text.suspended}</Badge> },
  ];
  return (
    <DataTable
      label={text.label}
      columns={columns}
      rows={empty ? [] : PEOPLE}
      rowId={(row) => row.id}
      rowLabel={(row) => row.name}
      copy={text.copy}
      defaultSort={{ columnId: "name", direction: "asc" }}
      stickyFirstColumn={sticky}
      selection={selectable ? { selected, onChange: setSelected } : undefined}
      bulkActions={selectable ? () => <Button size="sm" variant="destructive">{text.suspend}</Button> : undefined}
      rowActions={actions ? () => <Button size="sm" variant="ghost">{text.open}</Button> : undefined}
      empty={<EmptyState icon={Users} title={text.emptyTitle} />}
      className="m-4"
    />
  );
}

const meta = {
  title: "03 Organisms/DataTable",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: "A real `<table>` for lists of records: sortable headers (`aria-sort`, a button per header), pagination (hidden when everything fits), row actions in the last column and bulk selection with a mixed \"select all on this page\". The first column is the row header and can stay sticky while the table scrolls sideways on mobile. Filtering lives outside: compose it with FilterBar and pass the filtered rows. With no rows it renders `empty` instead." } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithSelection: Story = { args: { selectable: true } };
export const RowActions: Story = { args: { actions: true } };
export const Empty: Story = { args: { empty: true } };
export const Mobile: Story = { args: { selectable: true, actions: true, sticky: true }, decorators: [inViewport("mobile")] };
