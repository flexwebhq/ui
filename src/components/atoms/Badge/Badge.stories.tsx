import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, CircleAlert } from "lucide-react";
import { useCopy } from "@/docs/locale";
import { Badge, type BadgeProps } from "./Badge";

function Demo(props: BadgeProps) {
  const label = useCopy({ es: "Borrador", en: "Draft" });
  return <Badge {...props}>{props.children ?? label}</Badge>;
}

const meta = {
  title: "01 Atoms/Badge",
  component: Badge,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A short status or count next to a title, row or tab. Keep it to one or two words. Tones: `neutral` for plain states, `accent` for highlighted ones, `ok` and `bad` for outcomes, `solid` for counts and `outline` for categories (uppercase). A status is a filled tone with `dot`. Color is never the only signal: the word (or an icon with text) carries the meaning.",
      },
    },
  },
  argTypes: { tone: { control: "select", options: ["neutral", "accent", "ok", "bad", "solid", "outline"] } },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = { args: { tone: "neutral" } };
export const Accent: Story = {
  args: { tone: "accent" },
  render: function Render(args) {
    return <Badge {...args}>{useCopy({ es: "Nuevo", en: "New" })}</Badge>;
  },
};
export const Ok: Story = {
  args: { tone: "ok" },
  render: function Render(args) {
    const label = useCopy({ es: "Publicado", en: "Published" });
    return (
      <Badge {...args}>
        <Check aria-hidden />
        {label}
      </Badge>
    );
  },
};
export const Bad: Story = {
  args: { tone: "bad" },
  render: function Render(args) {
    const label = useCopy({ es: "Con errores", en: "Failed" });
    return (
      <Badge {...args}>
        <CircleAlert aria-hidden />
        {label}
      </Badge>
    );
  },
};
export const Count: Story = { args: { tone: "solid", children: "3" } };
/** A category: outlined and uppercase. */
export const Category: Story = { args: { tone: "outline" } };
/** A status: a filled tone with a leading dot. */
export const Status: Story = { args: { tone: "accent", dot: true } };
