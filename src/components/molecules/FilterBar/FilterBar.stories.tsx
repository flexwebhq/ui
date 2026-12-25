import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@/components/atoms";
import { useCopy } from "@/docs/locale";
import { FilterBar } from "./FilterBar";

function Demo({ filtered = false }: { filtered?: boolean }) {
  const [query, setQuery] = useState(filtered ? "car" : "");
  const [status, setStatus] = useState(filtered ? "active" : "");
  const text = useCopy({
    es: { label: "Filtrar usuarios", search: "Buscar", placeholder: "Nombre o correo", status: "Estado", all: "Todos", active: "Activos", suspended: "Suspendidos", clear: "Limpiar filtros", summary: filtered ? "1 de 8 usuarios" : "8 usuarios", invite: "Invitar" },
    en: { label: "Filter users", search: "Search", placeholder: "Name or email", status: "Status", all: "All", active: "Active", suspended: "Suspended", clear: "Clear filters", summary: filtered ? "1 of 8 users" : "8 users", invite: "Invite" },
  });
  return (
    <FilterBar
      className="w-full max-w-3xl"
      label={text.label}
      search={{ label: text.search, placeholder: text.placeholder, value: query, onChange: setQuery }}
      filters={[{ id: "status", label: text.status, value: status, onChange: setStatus, options: [{ value: "", label: text.all }, { value: "active", label: text.active }, { value: "suspended", label: text.suspended }] }]}
      onClear={() => {
        setQuery("");
        setStatus("");
      }}
      clearLabel={text.clear}
      summary={text.summary}
      actions={<Button variant="primary">{text.invite}</Button>}
    />
  );
}

const meta = {
  title: "02 Molecules/FilterBar",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "Search and filters above a list or table, as one labeled `search` landmark. Each filter is a labeled native select; \"Clear filters\" appears only while something is filtered; the summary (\"3 of 8 users\") is announced politely. Wraps on narrow screens." } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filtered: Story = { args: { filtered: true } };
