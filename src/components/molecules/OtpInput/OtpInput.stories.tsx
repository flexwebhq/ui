import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { FormField } from "../FormField/FormField";
import { OtpInput } from "./OtpInput";

function Field({ error = false, defaultValue = "" }: { error?: boolean; defaultValue?: string }) {
  const copy = useCopy({
    es: { label: "Código de 6 dígitos", hint: "Abrí tu app de autenticación.", error: "El código no es correcto o ya venció." },
    en: { label: "6-digit code", hint: "Open your authenticator app.", error: "The code is wrong or has expired." },
  });
  return (
    <FormField label={copy.label} hint={copy.hint} error={error ? copy.error : undefined} className="w-80">
      {(field) => <OtpInput {...field} defaultValue={defaultValue} />}
    </FormField>
  );
}

const meta = {
  title: "02 Molecules/OtpInput",
  component: Field,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "A one-time code from an authenticator app or a message. One numeric field (`autocomplete=\"one-time-code\"`), not one box per digit, so screen readers read one value and the browser can fill it from an SMS. It keeps digits only, up to `length`, and calls `onComplete` when the code is full.",
      },
    },
  },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { defaultValue: "482913" } };
export const Invalid: Story = { args: { defaultValue: "482913", error: true } };
