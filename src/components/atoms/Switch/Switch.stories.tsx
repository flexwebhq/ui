import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useCopy } from "@/docs/locale";
import { Switch } from "./Switch";

function Demo({ initial = false, disabled = false }: { initial?: boolean; disabled?: boolean }) {
  const [checked, setChecked] = useState(initial);
  const label = useCopy({ es: "Verificación en dos pasos", en: "Two-step verification" });
  return (
    <label className="flex items-center gap-3 text-ink">
      <Switch checked={checked} onCheckedChange={setChecked} disabled={disabled} />
      {label}
    </label>
  );
}

const meta = {
  title: "01 Atoms/Switch",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: { description: { component: "An on/off setting that applies at once, announced as `role=\"switch\"` with `aria-checked`. Inside a form saved later, use Checkbox." } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { initial: true } };
export const Disabled: Story = { args: { initial: true, disabled: true } };
