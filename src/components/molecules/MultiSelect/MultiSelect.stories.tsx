import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useCopy, useLocale } from "@/docs/locale";
import { ACCESS_ROLES, CLIENTS } from "@/fixtures/access";
import { MultiSelect } from "./MultiSelect";

function Demo({ kind = "roles", disabled = false }: { kind?: "roles" | "members"; disabled?: boolean }) {
  const locale = useLocale();
  const [roles, setRoles] = useState(["salesperson"]);
  const [members, setMembers] = useState(["cli_1", "cli_4"]);
  const text = useCopy({
    es: { roles: "Roles", rolesHint: "Puedes asignar varios: se suman.", members: "Clientes del grupo", search: "Buscar clientes", placeholder: "Nombre o ciudad", none: "Ningún cliente coincide", selected: (n: number) => `${n} seleccionados`, remove: (n: string) => `Quitar ${n}` },
    en: { roles: "Roles", rolesHint: "You can assign several: they add up.", members: "Group clients", search: "Search clients", placeholder: "Name or city", none: "No client matches", selected: (n: number) => `${n} selected`, remove: (n: string) => `Remove ${n}` },
  });
  if (kind === "members")
    return (
      <MultiSelect
        className="w-80"
        label={text.members}
        options={CLIENTS.map((client) => ({ value: client.id, label: client.name, description: client.city }))}
        value={members}
        onChange={setMembers}
        search={{ label: text.search, placeholder: text.placeholder }}
        noResults={text.none}
        summary={text.selected}
        removeLabel={text.remove}
        disabled={disabled}
      />
    );
  return (
    <MultiSelect
      className="w-80"
      label={text.roles}
      hint={text.rolesHint}
      options={ACCESS_ROLES.filter((role) => !role.external).map((role) => ({ value: role.id, label: role.name[locale], description: role.description[locale] }))}
      value={roles}
      onChange={setRoles}
      summary={text.selected}
      disabled={disabled}
    />
  );
}

const meta = {
  title: "02 Molecules/MultiSelect",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: { description: { component: "Several choices from a list, as a labeled `<fieldset>` of checkboxes: assigning roles to a user (they add up), or the **member picker** of a record group with search (ignores case and accents), chips with a remove button and a polite count. Options keep their order whatever the click order." } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Roles: Story = {};
export const MemberPicker: Story = { args: { kind: "members" } };
export const Disabled: Story = { args: { disabled: true } };
