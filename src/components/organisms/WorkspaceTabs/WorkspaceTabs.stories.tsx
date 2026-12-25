import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useCopy, useLocale, type Locale } from "@/docs/locale";
import { useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import { appsFor } from "@/fixtures";
import { WorkspaceTabs, type WorkspaceTab } from "./WorkspaceTabs";

const COPY: Record<Locale, { label: string; close: string; dirty: string; tabs: Record<string, string> }> = {
  es: { label: "Pestañas abiertas", close: "Cerrar pestaña", dirty: "Cambios sin guardar", tabs: { website: "Menús", pages: "Página de inicio", forms: "Contacto", crm: "Oportunidades", quotes: "Cotización 12", users: "Roles" } },
  en: { label: "Open tabs", close: "Close tab", dirty: "Unsaved changes", tabs: { website: "Menus", pages: "Home page", forms: "Contact", crm: "Deals", quotes: "Quote 12", users: "Roles" } },
};
const IDS = ["website", "pages", "forms", "crm", "quotes", "users"];

function Demo({ few }: { few?: boolean }) {
  const copy = useCopy(COPY);
  const apps = appsFor(useRole(), useLocale());
  const all: WorkspaceTab[] = (few ? IDS.slice(1, 3) : IDS).map((appId, index) => ({ id: `t-${appId}`, appId, label: copy.tabs[appId] ?? appId, dirty: index === 1, href: `#${appId}` }));
  const [open, setOpen] = useState(all);
  const [active, setActive] = useState(all[0]?.id);
  return (
    <div className="w-full bg-page">
      <WorkspaceTabs tabs={open} apps={apps} activeTabId={active} label={copy.label} closeLabel={copy.close} dirtyLabel={copy.dirty} onSelect={setActive} onClose={(id) => setOpen((tabs) => tabs.filter((tab) => tab.id !== id))} />
    </div>
  );
}

const meta = {
  title: "03 Organisms/WorkspaceTabs",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The open workspace tabs, horizontally scrollable. Tabs whose app is not among the visible apps are not rendered: switch the Role toolbar and the tabs of apps that role cannot see disappear. A dot marks unsaved changes; each tab can be closed.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Data: Story = {};
export const FewTabs: Story = { args: { few: true } };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
