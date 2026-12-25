import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useCopy, useLocale } from "@/docs/locale";
import { RECORD_GROUPS } from "@/fixtures/access";
import type { Scope } from "@/fixtures/access-types";
import { ScopeSelect } from "./ScopeSelect";

function Demo({ initial = { kind: "named", id: "own" }, required = false }: { initial?: Scope | null; required?: boolean }) {
  const locale = useLocale();
  const [scope, setScope] = useState<Scope | null>(initial);
  const text = useCopy({
    es: { label: "Alcance de Clientes", named: { own: "Propios", team: "Mi equipo", all: "Todos" }, copy: { none: "Sin alcance", namedGroup: "Alcances", groupsGroup: "Grupos de registros", group: (name: string) => `Grupo: ${name}` } },
    en: { label: "Clients scope", named: { own: "Own", team: "My team", all: "All" }, copy: { none: "No scope", namedGroup: "Scopes", groupsGroup: "Record groups", group: (name: string) => `Group: ${name}` } },
  });
  const groups = [...RECORD_GROUPS, { id: "rg_north", name: { es: "Zona norte", en: "North zone" }, resource: "quotiva.clients", members: [] }];
  return (
    <label className="grid w-64 gap-1 text-sm text-ink">
      {text.label}
      <ScopeSelect
        label={text.label}
        value={scope}
        onChange={setScope}
        named={(["own", "team", "all"] as const).map((id) => ({ id, label: text.named[id] }))}
        groups={groups.map((group) => ({ id: group.id, label: group.name[locale] }))}
        copy={text.copy}
        required={required}
      />
    </label>
  );
}

const meta = {
  title: "02 Molecules/ScopeSelect",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: { description: { component: "The scope dropdown of a permission row: the app's named scopes (Own, My team, All) and the admin-defined **record groups** of the same resource (\"Group: North zone\"), as one native select with two option groups. A `require_rule` resource marks it invalid until a scope is chosen. Free-form conditions do not exist." } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Named: Story = {};
export const RecordGroup: Story = { args: { initial: { kind: "group", id: "rg_north" } } };
export const RequiredEmpty: Story = { args: { initial: null, required: true } };
