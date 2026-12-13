import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy, useLocale, type Locale } from "@/docs/locale";
import { useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import { appsFor } from "@/fixtures";
import { Rail } from "./Rail";

const COPY: Record<Locale, { label: string }> = { es: { label: "Aplicaciones" }, en: { label: "Apps" } };

function Demo({ orientation, empty, activeAppId }: { orientation?: "vertical" | "horizontal"; empty?: boolean; activeAppId?: string }) {
  const { label } = useCopy(COPY);
  const apps = appsFor(useRole(), useLocale());
  return (
    <div className={orientation === "horizontal" ? "w-full border-t border-line bg-surface p-1" : "inline-block bg-surface p-2"}>
      <Rail apps={empty ? [] : apps} label={label} orientation={orientation} activeAppId={activeAppId ?? apps[1]?.id} hrefFor={(app) => `#${app.id}`} />
    </div>
  );
}

const meta = {
  title: "03 Organisms/Rail",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The app switcher. It renders the apps it receives (already filtered by the ACL; it never checks permissions): switch the Role toolbar to see apps appear and disappear. `vertical` shows icon-only buttons with a tooltip; `horizontal` is the mobile bottom navigation, with the icon above a short label.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {};
export const Horizontal: Story = { args: { orientation: "horizontal" } };
export const NoActiveApp: Story = { args: { activeAppId: "none" } };
export const NoApps: Story = { args: { empty: true } };
export const Mobile: Story = { args: { orientation: "horizontal" }, decorators: [inViewport("mobile")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
