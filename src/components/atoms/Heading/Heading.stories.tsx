import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { Heading, type HeadingProps } from "./Heading";

function Demo(props: HeadingProps) {
  const copy = useCopy({ es: "Páginas del sitio", en: "Site pages" });
  return <Heading {...props}>{props.children ?? copy}</Heading>;
}

const meta = {
  title: "01 Atoms/Heading",
  component: Heading,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A section title in the `ink` color, semibold, with tight leading. `level` sets the document outline (h1 to h6) and must follow the page structure without skipping levels; `size` changes only the look, so a level 2 heading can be small inside a dense panel. One level 1 heading per page.",
      },
    },
  },
  argTypes: {
    level: { control: "select", options: [1, 2, 3, 4, 5, 6] },
    size: { control: "select", options: ["3xl", "2xl", "xl", "lg", "base"] },
  },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Level1: Story = { args: { level: 1 } };
export const Level2: Story = { args: { level: 2 } };
export const Outline: Story = {
  render: function Render() {
    const copy = useCopy({
      es: ["Sitio", "Páginas", "Inicio", "Secciones"],
      en: ["Site", "Pages", "Home", "Sections"],
    });
    return (
      <div className="grid gap-3">
        {copy.map((text, index) => (
          <Heading key={text} level={(index + 1) as 1 | 2 | 3 | 4}>
            {text}
          </Heading>
        ))}
      </div>
    );
  },
};
export const SmallLevel2: Story = { args: { level: 2, size: "lg" } };
