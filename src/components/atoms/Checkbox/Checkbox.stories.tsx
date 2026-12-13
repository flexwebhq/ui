import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { Checkbox } from "./Checkbox";

function Demo({ disabled = false }: { disabled?: boolean }) {
  const text = useCopy({ es: ["Ver", "Exportar", "Seleccionar todo"], en: ["View", "Export", "Select all"] });
  return (
    <fieldset className="grid gap-2 text-ink">
      <label className="flex items-center gap-2"><Checkbox indeterminate disabled={disabled} />{text[2]}</label>
      <label className="flex items-center gap-2"><Checkbox defaultChecked disabled={disabled} />{text[0]}</label>
      <label className="flex items-center gap-2"><Checkbox disabled={disabled} />{text[1]}</label>
    </fieldset>
  );
}

const meta = {
  title: "01 Atoms/Checkbox",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: { description: { component: "A native checkbox on the accent token: a choice inside a form, a sensitive field group of a role, or a row of a table. `indeterminate` is the mixed state of a \"select all\". Always label it." } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {};
export const Disabled: Story = { args: { disabled: true } };
