import type { Meta, StoryObj } from "@storybook/react-vite";
import { useLocale } from "@/docs/locale";
import { AUDIT } from "@/fixtures/access";
import { AuditEntry } from "./AuditEntry";

const NAMES: Record<string, string> = { usr_ana: "Ana Martínez", usr_carla: "Carla Gómez" };
const CATEGORY = {
  es: { acl: "Permisos", support: "Soporte", action: "Acción", denial: "Denegación", reason: "Motivo", changes: "Cambios" },
  en: { acl: "Permissions", support: "Support", action: "Action", denial: "Denial", reason: "Reason", changes: "Changes" },
};

function Demo() {
  const locale = useLocale();
  const text = CATEGORY[locale];
  return (
    <ol className="grid max-w-xl">
      {AUDIT.map((entry) => (
        <AuditEntry
          key={entry.id}
          actor={NAMES[entry.actor] ?? entry.actor}
          summary={entry.summary[locale]}
          at={new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(entry.at))}
          dateTime={entry.at}
          category={{ label: text[entry.category], tone: entry.category === "denial" ? "bad" : entry.category === "support" ? "accent" : "neutral" }}
          reason={entry.reason && { label: text.reason, text: entry.reason[locale] }}
          changes={entry.changes?.map((change) => ({ ...change, field: change.field[locale] }))}
          changesLabel={text.changes}
        />
      ))}
    </ol>
  );
}

const meta = {
  title: "02 Molecules/AuditEntry",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: { description: { component: "One entry of an audit timeline: who did what and when (`<time>`), its retention category as a badge (permissions and support 2 years, actions 1 year, denials 90 days), the mandatory reason of support actions such as \"View as\", and the before → after of each change. Several entries go in an `<ol>`." } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Timeline: Story = {};
