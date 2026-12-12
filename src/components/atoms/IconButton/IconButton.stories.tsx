import type { Meta, StoryObj } from "@storybook/react-vite";
import { MoreHorizontal, PanelLeft, Settings, X } from "lucide-react";
import { useCopy } from "@/docs/locale";
import { IconButton, type IconButtonProps } from "./IconButton";

function Demo(props: Omit<IconButtonProps, "label"> & { label?: string }) {
  const label = useCopy({ es: "Ajustes", en: "Settings" });
  return <IconButton {...props} label={props.label ?? label} />;
}

const meta = {
  title: "01 Atoms/IconButton",
  component: IconButton,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A square button with only an icon, for toolbars, the rail and dense rows. `label` is required: it is the accessible name and the native tooltip, because the button has no visible text. Defaults to the `ghost` variant; use the same variants and sizes as Button.",
      },
    },
  },
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "ghost", "destructive"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    icon: { control: false },
    disabled: { control: "boolean" },
  },
  args: { icon: Settings, label: "" },
  render: ({ label, ...args }) => <Demo {...args} label={label || undefined} />,
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ghost: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Primary: Story = { args: { variant: "primary" } };

export const Toolbar: Story = {
  render: function Render() {
    const copy = useCopy({
      es: { panel: "Mostrar barra lateral", more: "Más acciones", close: "Cerrar" },
      en: { panel: "Show sidebar", more: "More actions", close: "Close" },
    });
    return (
      <div className="flex items-center gap-1 rounded-md bg-surface p-1 shadow-ring">
        <IconButton icon={PanelLeft} label={copy.panel} />
        <IconButton icon={MoreHorizontal} label={copy.more} />
        <IconButton icon={X} label={copy.close} />
      </div>
    );
  },
};

export const Disabled: Story = { args: { disabled: true } };
