import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { Text, type TextProps } from "./Text";

function Demo(props: TextProps) {
  const copy = useCopy({
    es: "Los cambios quedan en borrador hasta que los publiques.",
    en: "Changes stay in draft until you publish them.",
  });
  return <Text {...props}>{props.children ?? copy}</Text>;
}

const meta = {
  title: "01 Atoms/Text",
  component: Text,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Body text on the type scale (12, 13, 14 and 16 px). Tones map to text tokens: `default` (ink) for content, `muted` (ink-2) for secondary text, `subtle` (ink-3) for metadata on page, surface or inset backgrounds only, `accent` (accent-ink) for highlighted text, `ok` and `bad` for outcomes. `mono` switches to the code stack for IDs, paths and values. `as` picks the element without changing the look.",
      },
    },
  },
  argTypes: {
    size: { control: "inline-radio", options: ["xs", "sm", "base", "lg"] },
    tone: { control: "select", options: ["default", "muted", "subtle", "accent", "ok", "bad"] },
    weight: { control: "inline-radio", options: ["normal", "medium", "semibold"] },
    mono: { control: "boolean" },
    as: { control: "select", options: ["p", "span", "div", "code"] },
  },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Body: Story = {};
export const Tones: Story = {
  render: () => (
    <div className="grid gap-2 bg-page p-4">
      {(["default", "muted", "subtle", "accent", "ok", "bad"] as const).map((tone) => (
        <Demo key={tone} tone={tone} />
      ))}
    </div>
  ),
};
export const Sizes: Story = {
  render: () => (
    <div className="grid gap-2">
      {(["xs", "sm", "base", "lg"] as const).map((size) => (
        <Demo key={size} size={size} />
      ))}
    </div>
  ),
};
export const Mono: Story = { args: { mono: true, as: "code", tone: "muted", children: "pages/about-us.json" } };
