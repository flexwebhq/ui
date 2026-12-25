import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";
import { ViewAsBanner } from "./ViewAsBanner";

const START = Date.parse("2026-12-13T10:00:00Z");

function Demo({ minutes = 30 }: { minutes?: number }) {
  const text = useCopy({
    es: { message: "Viendo como Ana (vendedora) · solo lectura", remaining: (n: number) => `quedan ${n} min`, exit: "Salir" },
    en: { message: "Viewing as Ana (salesperson) · read-only", remaining: (n: number) => `${n} min left`, exit: "Exit" },
  });
  return <ViewAsBanner message={text.message} expiresAt={new Date(START + minutes * 60_000).toISOString()} remaining={text.remaining} exitLabel={text.exit} onExit={() => {}} now={() => START} />;
}

const meta = {
  title: "02 Molecules/ViewAsBanner",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: "The read-only banner of **View as**: who you are viewing as (\"Viewing as Ana (salesperson)\"), the minutes left of the 30-minute session (updated once a minute so screen readers are not flooded) and an Exit button. It goes in the workspace shell's banner slot and stays visible while the session lasts." } },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Started: Story = {};
export const AlmostOver: Story = { args: { minutes: 2 } };
