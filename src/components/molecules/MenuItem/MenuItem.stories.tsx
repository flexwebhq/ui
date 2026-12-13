import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, Home, Inbox, Settings } from "lucide-react";
import { useCopy, type Locale } from "@/docs/locale";
import { MenuItem } from "./MenuItem";

const COPY: Record<Locale, Record<"pages" | "home" | "inbox" | "settings", string>> = {
  es: { pages: "Páginas", home: "Inicio", inbox: "Bandeja", settings: "Ajustes" },
  en: { pages: "Pages", home: "Home", inbox: "Inbox", settings: "Settings" },
};

type DemoProps = { active?: boolean; badge?: string; collapsed?: boolean };

function Demo(props: DemoProps) {
  const copy = useCopy(COPY);
  return (
    <div className="w-56">
      <MenuItem label={copy.pages} icon={FileText} href="#pages" {...props} />
    </div>
  );
}

function ListDemo() {
  const copy = useCopy(COPY);
  return (
    <nav aria-label="Menu" className="w-56">
      <ul className="grid gap-0.5">
        <li><MenuItem label={copy.home} icon={Home} href="#home" active /></li>
        <li><MenuItem label={copy.pages} icon={FileText} href="#pages" /></li>
        <li><MenuItem label={copy.inbox} icon={Inbox} href="#inbox" badge="3" /></li>
        <li><MenuItem label={copy.settings} icon={Settings} href="#settings" /></li>
      </ul>
    </nav>
  );
}

const meta = {
  title: "02 Molecules/MenuItem",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "One entry of the sidebar or a menu. With `href` it is a link, without it a button. `active` sets `aria-current=\"page\"` and the accent style (`bg-accent-bg text-accent-ink`). `badge` shows a count or short text. `collapsed` keeps only the icon: the label stays as visually hidden text and becomes the tooltip.",
      },
    },
  },
  args: { active: false, collapsed: false },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Active: Story = { args: { active: true } };
export const WithBadge: Story = { args: { badge: "3" } };
export const Collapsed: Story = { args: { collapsed: true } };
export const List: Story = { render: () => <ListDemo /> };
