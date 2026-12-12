import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bot, Check, FileText, Globe, Image, Layers, Search, Settings, Sparkles, Users } from "lucide-react";
import { useCopy } from "@/docs/locale";
import { Icon } from "./Icon";

const meta = {
  title: "01 Atoms/Icon",
  component: Icon,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A Lucide icon at a token size (14, 16 or 20 px) with a 2 px stroke. It takes the current text color, so color it through its parent with a text token. Icons are decorative and hidden from assistive technology unless you pass `label`; an icon that carries meaning on its own needs a label.",
      },
    },
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    icon: { control: false },
  },
  args: { icon: Sparkles },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decorative: Story = {
  render: (args) => (
    <span className="text-ink">
      <Icon {...args} />
    </span>
  ),
};

export const WithLabel: Story = {
  render: function Render(args) {
    const label = useCopy({ es: "Agente activo", en: "Agent active" });
    return (
      <span className="text-accent-ink">
        <Icon {...args} icon={Bot} label={label} />
      </span>
    );
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-end gap-4 text-ink">
      <Icon {...args} size="sm" />
      <Icon {...args} size="md" />
      <Icon {...args} size="lg" />
    </div>
  ),
};

export const Set: Story = {
  render: () => (
    <div className="grid grid-cols-5 gap-4 text-ink-2">
      {[FileText, Image, Layers, Users, Globe, Search, Settings, Bot, Check, Sparkles].map((icon, index) => (
        <Icon key={index} icon={icon} size="lg" />
      ))}
    </div>
  ),
};
