import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { Divider } from "./Divider";

function Labeled() {
  return <Divider label={useCopy({ es: "o", en: "or" })} className="w-80" />;
}

const meta = {
  title: "01 Atoms/Divider",
  component: Divider,
  tags: ["autodocs"],
  args: { className: "w-80" },
  parameters: {
    docs: {
      description: {
        component:
          "A horizontal rule between groups. With a `label` (\"or\" between the password form and the passkey button) the text is read and the lines are decorative; without one it is a `separator`.",
      },
    },
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const WithLabel: Story = { render: () => <Labeled /> };
