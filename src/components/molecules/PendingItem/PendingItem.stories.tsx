import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bot, FileText, Mail } from "lucide-react";
import { useCopy } from "@/docs/locale";
import { PendingItem } from "./PendingItem";

function Demo() {
  const copy = useCopy({
    es: [
      { title: "Inicio: nuevo encabezado", meta: "Bruno Díaz · hace 2 h", status: "Borrador" },
      { title: "Invitación a carla@example.com", meta: "Enviada ayer", status: "Pendiente" },
      { title: "Traducir la página Servicios", meta: "Agente · en curso", status: "Trabajando" },
    ],
    en: [
      { title: "Home: new hero", meta: "Bruno Díaz · 2 h ago", status: "Draft" },
      { title: "Invitation to carla@example.com", meta: "Sent yesterday", status: "Pending" },
      { title: "Translate the Services page", meta: "Agent · running", status: "Working" },
    ],
  });
  return (
    <ul className="w-96 divide-y divide-line rounded-md bg-surface px-4 shadow-ring">
      <PendingItem icon={FileText} href="#change" title={copy[0]!.title} meta={copy[0]!.meta} status={{ label: copy[0]!.status }} />
      <PendingItem icon={Mail} title={copy[1]!.title} meta={copy[1]!.meta} status={{ label: copy[1]!.status, tone: "accent" }} />
      <PendingItem icon={Bot} title={copy[2]!.title} meta={copy[2]!.meta} status={{ label: copy[2]!.status, tone: "ok" }} />
    </ul>
  );
}

const meta = {
  title: "02 Molecules/PendingItem",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "One row of a pending list on the home: changes to review, invitations, agent tasks. Icon, title (a link with `href`), who and when, and a status word in a badge. It is an `<li>`: render it inside a `<ul>`.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {};
