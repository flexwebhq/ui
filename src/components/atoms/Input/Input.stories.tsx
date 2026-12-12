import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId } from "react";
import { useCopy } from "@/docs/locale";
import { Input, type InputProps } from "./Input";

function Field(props: InputProps & { error?: string }) {
  const id = useId();
  const copy = useCopy({
    es: { label: "Título de la página", placeholder: "Ej.: Sobre nosotros" },
    en: { label: "Page title", placeholder: "E.g. About us" },
  });
  const { error, ...input } = props;
  return (
    <div className="grid w-72 gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {copy.label}
      </label>
      <Input
        id={id}
        placeholder={copy.placeholder}
        aria-describedby={error ? `${id}-error` : undefined}
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-bad">
          {error}
        </p>
      )}
    </div>
  );
}

const meta = {
  title: "01 Atoms/Input",
  component: Input,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A single-line text field on the `field` background. It always has a label: a visible `<label htmlFor>` (preferred) or `aria-label`. The placeholder is an example, never the label; it uses `ink-2` because `ink-3` is too faint on `field`. `invalid` sets `aria-invalid` and a red outline; pair it with a visible message linked by `aria-describedby`.",
      },
    },
  },
  argTypes: { invalid: { control: "boolean" }, disabled: { control: "boolean" } },
  render: (args) => <Field {...args} />,
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { defaultValue: "Flexweb" } };
export const Invalid: Story = {
  args: { invalid: true, defaultValue: "" },
  render: function Render(args) {
    const error = useCopy({ es: "El título es obligatorio.", en: "The title is required." });
    return <Field {...args} error={error} />;
  },
};
export const Disabled: Story = { args: { disabled: true, defaultValue: "Flexweb" } };
