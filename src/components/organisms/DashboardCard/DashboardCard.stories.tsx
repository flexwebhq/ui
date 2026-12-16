import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText } from "lucide-react";
import { PendingItem } from "@/components/molecules";
import { useCopy } from "@/docs/locale";
import { DashboardCard, type DashboardCardProps } from "./DashboardCard";

function Demo({ status = "ready" }: { status?: DashboardCardProps["status"] }) {
  const copy = useCopy({
    es: {
      app: "Páginas", title: "Cambios por revisar", all: "Ver todo",
      items: [["Inicio: nuevo encabezado", "Bruno Díaz · hace 2 h"], ["Contacto: horarios", "Bruno Díaz · ayer"]],
      card: { loading: "Cargando la tarjeta", errorTitle: "No se pudo cargar esta tarjeta", retry: "Reintentar", forbiddenTitle: "Sin acceso a estos datos", forbiddenDescription: "Tu rol puede usar la app, pero no ver esta información." },
    },
    en: {
      app: "Pages", title: "Changes to review", all: "See all",
      items: [["Home: new hero", "Bruno Díaz · 2 h ago"], ["Contact: opening hours", "Bruno Díaz · yesterday"]],
      card: { loading: "Loading the card", errorTitle: "Could not load this card", retry: "Retry", forbiddenTitle: "No access to this data", forbiddenDescription: "Your role can use the app but not see this information." },
    },
  });
  return (
    <DashboardCard
      className="w-96"
      appName={copy.app}
      appIcon="file-text"
      title={copy.title}
      status={status}
      copy={copy.card}
      onRetry={() => undefined}
      action={<a href="#changes" className="font-medium text-accent-ink hover:underline">{copy.all}</a>}
    >
      <ul className="divide-y divide-line">
        {copy.items.map(([title, meta]) => (
          <PendingItem key={title} icon={FileText} title={title!} meta={meta} />
        ))}
      </ul>
    </DashboardCard>
  );
}

const meta = {
  title: "03 Organisms/DashboardCard",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "The card slot an app contributes to the home: the app's name and icon, a title, an optional action and the app's content. The card is a `section` named by its title.",
          "- Each card owns its states, so one failing app never breaks the home: **ready**, **loading** (skeleton), **error** (alert + retry) and **forbidden**.",
          "- **Forbidden** is a 403 from the card's own data call: the card degrades to a notice and never shows the data. An app the user has no permission for gets no card at all; the home only places cards of visible apps.",
        ].join("\n"),
      },
    },
  },
  argTypes: { status: { control: "inline-radio", options: ["ready", "loading", "error", "forbidden"] } },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Loading: Story = { args: { status: "loading" } };
export const Failure: Story = { name: "Error", args: { status: "error" } };
export const Forbidden: Story = { args: { status: "forbidden" } };
