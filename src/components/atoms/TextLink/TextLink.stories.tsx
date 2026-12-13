import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { Text } from "../Text/Text";
import { TextLink } from "./TextLink";

function InText() {
  const copy = useCopy({
    es: { before: "¿Todavía no tenés acceso?", link: "Pedí una invitación", after: "a quien administra el sitio." },
    en: { before: "No access yet?", link: "Ask for an invitation", after: "from the site admin." },
  });
  return (
    <Text>
      {copy.before} <TextLink href="#">{copy.link}</TextLink> {copy.after}
    </Text>
  );
}

function AsButton() {
  const label = useCopy({ es: "Recibir el código por SMS", en: "Get the code by SMS" });
  return (
    <TextLink asChild>
      <button type="button">{label}</button>
    </TextLink>
  );
}

const meta = {
  title: "01 Atoms/TextLink",
  component: InText,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "An inline link in text or under a form. Accent ink (AA in light and dark) and always underlined, so color is never the only signal. `asChild` gives a `<button>` the same look for in-page actions (\"Get the code by SMS\"). The main action of a view is a Button.",
      },
    },
  },
} satisfies Meta<typeof InText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InRunningText: Story = {};
export const ButtonAction: Story = { render: () => <AsButton /> };
