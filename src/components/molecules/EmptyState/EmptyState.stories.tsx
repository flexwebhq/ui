import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, Lock, Plus, SearchX } from "lucide-react";
import { Button, Icon } from "@/components/atoms";
import { useCopy, type Locale } from "@/docs/locale";
import { EmptyState } from "./EmptyState";

const COPY: Record<Locale, Record<"empty" | "search" | "denied", [string, string, string]>> = {
  es: {
    empty: ["Todavía no hay páginas", "Creá la primera página del sitio.", "Nueva página"],
    search: ["Sin resultados", "Probá con otras palabras o quitá filtros.", "Limpiar filtros"],
    denied: ["No tenés acceso", "Pedile a un administrador del sitio que te dé permiso.", ""],
  },
  en: {
    empty: ["No pages yet", "Create the first page of the site.", "New page"],
    search: ["No results", "Try other words or clear the filters.", "Clear filters"],
    denied: ["You do not have access", "Ask a site admin to grant you permission.", ""],
  },
};

const ICONS = { empty: FileText, search: SearchX, denied: Lock };

function Demo({ kind = "empty" }: { kind?: keyof typeof ICONS }) {
  const [title, description, action] = useCopy(COPY)[kind];
  return (
    <EmptyState
      icon={ICONS[kind]}
      title={title}
      description={description}
      action={
        action ? (
          <Button variant={kind === "empty" ? "primary" : "secondary"}>
            {kind === "empty" && <Icon icon={Plus} />}
            {action}
          </Button>
        ) : undefined
      }
    />
  );
}

const meta = {
  title: "02 Molecules/EmptyState",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "What a list, page or panel shows when there is nothing to show: no data yet, no results, or no permission. An icon, a title (pick `headingLevel` from where it sits), why, and the next step as one button. A no-permission state has no action the user can take.",
      },
    },
  },
  argTypes: { kind: { control: "inline-radio", options: ["empty", "search", "denied"] } },
  args: { kind: "empty" },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoData: Story = {};
export const NoResults: Story = { args: { kind: "search" } };
export const NoPermission: Story = { args: { kind: "denied" } };
