import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { SectionHeader } from "./SectionHeader";

function Demo({ full = true }: { full?: boolean }) {
  const copy = useCopy({
    es: { title: "Cambios por revisar", description: "Aprobá o descartá antes de publicar.", count: "4 pendientes", all: "Ver todo" },
    en: { title: "Changes to review", description: "Approve or discard before publishing.", count: "4 pending", all: "See all" },
  });
  return (
    <div className="w-96 rounded-md bg-surface p-4 shadow-ring">
      {full ? (
        <SectionHeader
          title={copy.title}
          description={copy.description}
          count={4}
          countLabel={copy.count}
          action={<a href="#changes" className="font-medium text-accent-ink hover:underline">{copy.all}</a>}
        />
      ) : (
        <SectionHeader title={copy.title} />
      )}
    </div>
  );
}

const meta = {
  title: "02 Molecules/SectionHeader",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "The title row of a page section or card: a heading (pick `level` from the outline), an optional count with a spoken `countLabel`, a short description and one action on the right, usually \"See all\".",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Full: Story = {};
export const TitleOnly: Story = { args: { full: false } };
