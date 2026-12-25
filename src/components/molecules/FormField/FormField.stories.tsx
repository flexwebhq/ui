import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "@/components/atoms";
import { useCopy } from "@/docs/locale";
import { FormField, type FormFieldProps } from "./FormField";

type DemoProps = Omit<FormFieldProps, "label" | "children"> & { showHint?: boolean; showError?: boolean; disabled?: boolean };

function Demo({ showHint, showError, disabled, ...props }: DemoProps) {
  const copy = useCopy({
    es: { label: "Correo electrónico", hint: "Te enviamos el enlace de acceso aquí.", error: "Escribí un correo válido.", required: "obligatorio" },
    en: { label: "Email", hint: "We send the sign-in link here.", error: "Enter a valid email.", required: "required" },
  });
  return (
    <FormField
      className="w-80"
      label={copy.label}
      hint={showHint ? copy.hint : undefined}
      error={showError ? copy.error : undefined}
      requiredLabel={copy.required}
      {...props}
    >
      {(field) => <Input type="email" autoComplete="email" disabled={disabled} defaultValue={showError ? "ana@" : undefined} {...field} />}
    </FormField>
  );
}

const meta = {
  title: "02 Molecules/FormField",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A label, a control, a hint and an error, linked for assistive technology. The children render prop receives `id`, `required`, `aria-invalid` and `aria-describedby` (error first, then hint): spread them on an Input. The error has an icon, so color is never the only signal. `requiredLabel` is spoken and shown after the label; without it a hidden-from-readers asterisk marks it and the control's `required` does the rest.",
      },
    },
  },
  args: { showHint: true, showError: false, required: false, disabled: false },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Required: Story = { args: { required: true } };
export const WithError: Story = { args: { showError: true, required: true } };
export const Disabled: Story = { args: { disabled: true } };
