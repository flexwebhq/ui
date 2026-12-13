import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { FormField } from "../FormField/FormField";
import { PasswordInput } from "./PasswordInput";

function Field({ error = false, disabled = false }: { error?: boolean; disabled?: boolean }) {
  const copy = useCopy({
    es: { label: "Contraseña", show: "Mostrar contraseña", hide: "Ocultar contraseña", error: "La contraseña tiene que tener al menos 12 caracteres." },
    en: { label: "Password", show: "Show password", hide: "Hide password", error: "The password needs at least 12 characters." },
  });
  return (
    <FormField label={copy.label} error={error ? copy.error : undefined} className="w-80">
      {(field) => <PasswordInput {...field} defaultValue="corto" disabled={disabled} showLabel={copy.show} hideLabel={copy.hide} />}
    </FormField>
  );
}

const meta = {
  title: "02 Molecules/PasswordInput",
  component: Field,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "A password field with a show/hide toggle. The toggle is a pressed/unpressed button (`aria-pressed`) whose name says what it does. Spread a FormField's props on it like on an Input. `autoComplete` defaults to `current-password`; screens that set a password pass `new-password`.",
      },
    },
  },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = { args: { error: true } };
export const Disabled: Story = { args: { disabled: true } };
