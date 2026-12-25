import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { Skeleton, type SkeletonProps } from "./Skeleton";

function Demo(props: Omit<SkeletonProps, "label">) {
  const label = useCopy({ es: "Cargando páginas", en: "Loading pages" });
  return <Skeleton label={label} className="w-80" {...props} />;
}

const meta = {
  title: "02 Molecules/Skeleton",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "The loading state of a block: placeholder bars in the shape of the content to come. It is one `role=\"status\"` region with `aria-busy` and a visually hidden label, so a screen reader hears \"Loading pages\" once instead of empty boxes. Bars use `field` and pulse only under `prefers-reduced-motion: no-preference`.",
      },
    },
  },
  argTypes: { lines: { control: { type: "range", min: 1, max: 8 } } },
  args: { lines: 3, media: false },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Paragraph: Story = {};
export const ListItem: Story = { args: { lines: 2, media: true } };
export const List: Story = {
  render: function Render() {
    return (
      <div className="grid w-80 gap-4">
        {[0, 1, 2].map((key) => (
          <Demo key={key} lines={2} media />
        ))}
      </div>
    );
  },
};
