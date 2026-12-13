import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy, useLocale, type Locale } from "@/docs/locale";
import { useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import { appsFor } from "@/fixtures";
import { Sidebar, type SidebarCopy } from "./Sidebar";

const COPY: Record<Locale, SidebarCopy> = {
  es: { label: "Menú de la aplicación", loading: "Cargando el menú", emptyTitle: "Sin entradas", emptyDescription: "Esta aplicación aún no tiene menú.", noPermissionTitle: "Sin acceso", noPermissionDescription: "Pide acceso a un administrador del sitio." },
  en: { label: "App menu", loading: "Loading menu", emptyTitle: "No entries", emptyDescription: "This app has no menu yet.", noPermissionTitle: "No access", noPermissionDescription: "Ask a site admin for access." },
};

type DemoProps = { collapsed?: boolean; loading?: boolean; state?: "data" | "empty" | "no-permission" };

function Demo({ collapsed, loading, state = "data" }: DemoProps) {
  const copy = useCopy(COPY);
  const app = appsFor(useRole(), useLocale())[0];
  const shown = state === "no-permission" ? undefined : state === "empty" && app ? { ...app, menu: [] } : app;
  return (
    <div className="h-full min-h-80 bg-surface">
      <Sidebar app={shown} activeEntryId={shown?.menu[0]?.id} collapsed={collapsed} loading={loading} copy={copy} />
    </div>
  );
}

const meta = {
  title: "03 Organisms/Sidebar",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The menu of the active app: its name and one menu item per entry the user may see (the Role toolbar changes them). Without an app (no permission) it shows an empty state; while loading, a busy skeleton. `collapsed` keeps only icons.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Data: Story = {};
export const Collapsed: Story = { args: { collapsed: true } };
export const Loading: Story = { args: { loading: true } };
export const Empty: Story = { args: { state: "empty" } };
export const NoPermission: Story = { args: { state: "no-permission" } };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Tablet: Story = { args: { collapsed: true }, decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
