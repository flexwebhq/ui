import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, Save, Trash2 } from "lucide-react";
import { useCopy } from "@/docs/locale";
import { Button, type ButtonProps } from "./Button";

function Demo(props: ButtonProps) {
  const label = useCopy({ es: "Guardar cambios", en: "Save changes" });
  return <Button {...props}>{props.children ?? label}</Button>;
}

const meta = {
  title: "01 Atoms/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "An action, built on the shadcn/ui button. Use one `primary` button per view for the main action, `secondary` for the rest, `ghost` inside toolbars and dense lists, and `destructive` only for actions that delete or cannot be undone. Labels say what happens (\"Save changes\", not \"OK\"). Solid fills use the `accent-ink` token, which meets WCAG AA in light and dark. `asChild` renders a link or another element with the button styles.",
      },
    },
  },
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "ghost", "destructive"], description: "Visual emphasis." },
    size: { control: "inline-radio", options: ["sm", "md", "lg"], description: "Height: 28, 32 or 36 px." },
    disabled: { control: "boolean" },
    asChild: { control: false },
  },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: "primary" } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };


export const WithIcon: Story = {
  args: { variant: "primary" },
  render: function Render(args) {
    const label = useCopy({ es: "Nueva página", en: "New page" });
    return (
      <Button {...args}>
        <Plus aria-hidden />
        {label}
      </Button>
    );
  },
};

export const Sizes: Story = {
  render: function Render(args) {
    const label = useCopy({ es: "Guardar", en: "Save" });
    return (
      <div className="flex items-center gap-3">
        {(["sm", "md", "lg"] as const).map((size) => (
          <Button key={size} {...args} size={size}>
            <Save aria-hidden />
            {label} {size}
          </Button>
        ))}
      </div>
    );
  },
};

export const Disabled: Story = { args: { variant: "primary", disabled: true } };

export const Destructive: Story = {
  args: { variant: "destructive" },
  render: function Render(args) {
    const label = useCopy({ es: "Eliminar página", en: "Delete page" });
    return (
      <Button {...args}>
        <Trash2 aria-hidden />
        {label}
      </Button>
    );
  },
};
