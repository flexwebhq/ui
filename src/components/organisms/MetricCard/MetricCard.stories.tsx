import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleDollarSign, FileText, Handshake } from "lucide-react";
import { useCopy, type Locale } from "@/docs/locale";
import { inViewport } from "@/docs/viewports";
import { MetricCard } from "./MetricCard";

const COPY: Record<Locale, { sales: string; context: string; deals: string; dealsContext: string; quotes: string; quotesContext: string; options: (title: string) => string; open: string; export: string; loading: string }> = {
  es: {
    sales: "Ventas del mes", context: "+12% vs el mes pasado", deals: "Tratos abiertos", dealsContext: "3 nuevos esta semana", quotes: "Cotizaciones vencidas",
    quotesContext: "2 más que la semana pasada", options: (title) => `Opciones de ${title}`, open: "Abrir reporte", export: "Exportar", loading: "Cargando la métrica",
  },
  en: {
    sales: "Sales this month", context: "+12% vs last month", deals: "Open deals", dealsContext: "3 new this week", quotes: "Overdue quotes",
    quotesContext: "2 more than last week", options: (title) => `${title} options`, open: "Open report", export: "Export", loading: "Loading the metric",
  },
};

function Demo({ loading, menuOpen }: { loading?: boolean; menuOpen?: boolean }) {
  const text = useCopy(COPY);
  const actions = [{ id: "open", label: text.open }, { id: "export", label: text.export }];
  return (
    <div className="grid gap-4 bg-page p-4 @lg:grid-cols-3">
      <MetricCard icon={CircleDollarSign} title={text.sales} value="128,400" unit="MXN" context={text.context} contextTone="ok" actions={actions} menuLabel={text.options(text.sales)} loading={loading} loadingLabel={text.loading} defaultMenuOpen={menuOpen} />
      <MetricCard icon={Handshake} title={text.deals} value="24" context={text.dealsContext} actions={actions} menuLabel={text.options(text.deals)} loading={loading} loadingLabel={text.loading} />
      <MetricCard icon={FileText} title={text.quotes} value="5" context={text.quotesContext} contextTone="bad" loading={loading} loadingLabel={text.loading} />
    </div>
  );
}

const meta = {
  title: "03 Organisms/MetricCard",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A metric at a glance, reusable by apps and by agent answers: icon, title and a ⋮ menu (a disclosure, only with actions); the big number with its unit; one context line whose text carries the meaning (its color only reinforces it). `loading` shows a skeleton.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const MenuOpen: Story = { args: { menuOpen: true } };
export const Loading: Story = { args: { loading: true } };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
