import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileCheck, Users } from "lucide-react";
import { useCopy } from "@/docs/locale";
import { StatTile } from "./StatTile";

function Demo({ linked = false }: { linked?: boolean }) {
  const copy = useCopy({
    es: { invitations: "Invitaciones pendientes", expire: "2 vencen esta semana", changes: "Cambios por revisar" },
    en: { invitations: "Pending invitations", expire: "2 expire this week", changes: "Changes to review" },
  });
  return (
    <div className="grid w-80 gap-3">
      <StatTile icon={Users} label={copy.invitations} value={3} hint={copy.expire} href={linked ? "#invitations" : undefined} />
      <StatTile icon={FileCheck} label={copy.changes} value={12} href={linked ? "#changes" : undefined} />
    </div>
  );
}

const meta = {
  title: "02 Molecules/StatTile",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "One number worth a glance on a home: a label, its value (already formatted) and an optional hint. Label and value are a term and its definition. With `href` the whole tile links to the list behind the number; its accessible name is its visible text (label, value, hint).",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Linked: Story = { args: { linked: true } };
