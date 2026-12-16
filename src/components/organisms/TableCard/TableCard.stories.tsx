import type { Meta, StoryObj } from "@storybook/react-vite";
import { Handshake, SearchX } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/atoms";
import { EmptyState } from "@/components/molecules";
import { useCopy, useLocale, type Locale } from "@/docs/locale";
import { inViewport } from "@/docs/viewports";
import { TableCard, type TableCardCopy, type TableColumn } from "./TableCard";

type Status = "open" | "won" | "lost";
type Deal = { id: string; name: string; company: string; category: string; status: Status; amount: number };

const DEALS: Deal[] = [
  { id: "TRK-204", name: "Señalética sucursal norte", company: "Grupo Alba", category: "Retail", status: "open", amount: 48200 },
  { id: "TRK-198", name: "Rotulación de flotilla", company: "Logística Sur", category: "Fleet", status: "won", amount: 125000 },
  { id: "TRK-191", name: "Stand para expo", company: "Clínica Vida", category: "Events", status: "open", amount: 36500 },
  { id: "TRK-185", name: "Lonas de temporada", company: "Grupo Alba", category: "Retail", status: "lost", amount: 12800 },
  { id: "TRK-180", name: "Uniformes bordados", company: "Hotel Mar", category: "Apparel", status: "won", amount: 21900 },
];

const COPY: Record<Locale, TableCardCopy & { title: string; all: string; status: Record<Status, string>; columns: Record<"deal" | "company" | "category" | "status" | "amount", string>; empty: string; emptyBody: string }> = {
  es: {
    title: "Tratos", segments: "Filtrar tratos", search: "Buscar tratos", sortBy: (header) => `Ordenar por ${header}`, loading: "Cargando tratos",
    all: "Todos", status: { open: "Abierto", won: "Ganado", lost: "Perdido" },
    columns: { deal: "Trato", company: "Empresa", category: "Categoría", status: "Estado", amount: "Monto" },
    empty: "Sin resultados", emptyBody: "Prueba con otra búsqueda o filtro.",
  },
  en: {
    title: "Deals", segments: "Filter deals", search: "Search deals", sortBy: (header) => `Sort by ${header}`, loading: "Loading deals",
    all: "All", status: { open: "Open", won: "Won", lost: "Lost" },
    columns: { deal: "Deal", company: "Company", category: "Category", status: "Status", amount: "Amount" },
    empty: "No results", emptyBody: "Try another search or filter.",
  },
};
const tones = { open: "accent", won: "ok", lost: "bad" } as const;

function Demo({ loading, query = "", selected = "TRK-191" }: { loading?: boolean; query?: string; selected?: string }) {
  const { title, all, status, columns: names, empty, emptyBody, ...copy } = useCopy(COPY);
  const locale = useLocale();
  const [segment, setSegment] = useState<"all" | Status>("all");
  const [search, setSearch] = useState(query);
  const money = new Intl.NumberFormat(locale === "es" ? "es-MX" : "en-US", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
  const columns: TableColumn<Deal>[] = [
    { id: "deal", header: names.deal, sortValue: (deal) => deal.name, cell: (deal) => (
      <span className="grid"><span className="font-medium">{deal.name}</span><span className="text-xs text-ink-2">{deal.id}</span></span>
    ) },
    { id: "company", header: names.company, sortValue: (deal) => deal.company, cell: (deal) => deal.company },
    { id: "category", header: names.category, cell: (deal) => <Badge tone="outline">{deal.category}</Badge> },
    { id: "status", header: names.status, sortValue: (deal) => deal.status, cell: (deal) => <Badge tone={tones[deal.status]} dot>{status[deal.status]}</Badge> },
    { id: "amount", header: names.amount, align: "end", sortValue: (deal) => deal.amount, cell: (deal) => money.format(deal.amount) },
  ];
  const needle = search.trim().toLowerCase();
  const rows = DEALS.filter((deal) => (segment === "all" || deal.status === segment) && (!needle || `${deal.name} ${deal.company} ${deal.id}`.toLowerCase().includes(needle)));
  const count = (value: Status) => DEALS.filter((deal) => deal.status === value).length;
  return (
    <div className="bg-page p-4">
      <TableCard
        title={title}
        icon={Handshake}
        columns={columns}
        rows={rows}
        rowKey={(deal) => deal.id}
        copy={copy}
        segments={[{ id: "all", label: all, count: DEALS.length }, ...(["open", "won", "lost"] as const).map((value) => ({ id: value, label: status[value], count: count(value) }))]}
        activeSegmentId={segment}
        onSegmentChange={(id) => setSegment(id as "all" | Status)}
        searchValue={search}
        onSearchChange={setSearch}
        selectedRowId={selected}
        loading={loading}
        empty={<EmptyState icon={SearchX} title={empty} description={emptyBody} headingLevel={4} />}
      />
    </div>
  );
}

const meta = {
  title: "03 Organisms/TableCard",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "A table in a card, reusable by apps and by agent answers.",
          "- Segmented tabs on the left (pressed buttons) and search on the right; the caller filters the rows.",
          "- Sortable headers: a button per header, `aria-sort` on the column; click again to reverse.",
          "- Category = `Badge tone=\"outline\"` (uppercase); status = a filled `Badge` with `dot`.",
          "- The selected row has a left accent bar and `aria-current`. States: data, loading (skeleton), empty (an `EmptyState` slot).",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { query: "zzz" } };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
