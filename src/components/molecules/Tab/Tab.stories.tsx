import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, Home, Settings } from "lucide-react";
import { useCopy, type Locale } from "@/docs/locale";
import { Tab } from "./Tab";

const COPY: Record<Locale, Record<"home" | "pages" | "settings" | "dirty" | "close", string>> = {
  es: { home: "Inicio", pages: "Páginas", settings: "Ajustes", dirty: "Cambios sin guardar", close: "Cerrar pestaña" },
  en: { home: "Home", pages: "Pages", settings: "Settings", dirty: "Unsaved changes", close: "Close tab" },
};

type DemoProps = { active?: boolean; dirty?: boolean; closable?: boolean };

function Demo({ closable, ...props }: DemoProps) {
  const copy = useCopy(COPY);
  const close = closable ? { onClose: () => {}, closeLabel: copy.close } : {};
  return <Tab label={copy.pages} icon={FileText} href="#pages" dirtyLabel={copy.dirty} {...props} {...close} />;
}

function RowDemo() {
  const copy = useCopy(COPY);
  const close = { onClose: () => {}, closeLabel: copy.close };
  return (
    <nav aria-label="Tabs">
      <ul className="flex items-center gap-1 rounded-md bg-inset p-1">
        <li><Tab label={copy.home} icon={Home} href="#home" {...close} /></li>
        <li><Tab label={copy.pages} icon={FileText} href="#pages" active dirty dirtyLabel={copy.dirty} {...close} /></li>
        <li><Tab label={copy.settings} icon={Settings} href="#settings" {...close} /></li>
      </ul>
    </nav>
  );
}

const meta = {
  title: "02 Molecules/Tab",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "One workspace tab: a link (with `href`) or a button, with an optional icon. It renders no `<li>`; the organism wraps tabs in `<nav aria-label><ul>`. `active` sets `aria-current=\"page\"`. `dirty` shows a dot with visually hidden `dirtyLabel`. With `onClose`, a close button sits next to the link (never nested inside it) and needs `closeLabel`.",
      },
    },
  },
  args: { active: false, dirty: false, closable: false },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Active: Story = { args: { active: true } };
export const Dirty: Story = { args: { dirty: true } };
export const Closable: Story = { args: { closable: true } };
export const Row: Story = { render: () => <RowDemo /> };
