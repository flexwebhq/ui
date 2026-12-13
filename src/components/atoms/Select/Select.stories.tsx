import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { Select } from "./Select";

function Demo({ invalid = false, disabled = false }: { invalid?: boolean; disabled?: boolean }) {
  const text = useCopy({
    es: { label: "Estado", all: "Todos", active: "Activo", suspended: "Suspendido" },
    en: { label: "Status", all: "All", active: "Active", suspended: "Suspended" },
  });
  return (
    <label className="grid w-56 gap-1 text-sm text-ink">
      {text.label}
      <Select invalid={invalid} disabled={disabled} defaultValue="">
        <option value="">{text.all}</option>
        <option value="active">{text.active}</option>
        <option value="suspended">{text.suspended}</option>
      </Select>
    </label>
  );
}

const meta = {
  title: "01 Atoms/Select",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: { description: { component: "A native single choice styled like Input. Native means keyboard, screen readers and the mobile picker work without code; use `<optgroup>` to group options (see ScopeSelect). Always label it." } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = { args: { invalid: true } };
export const Disabled: Story = { args: { disabled: true } };
