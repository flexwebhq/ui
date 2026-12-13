import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell } from "lucide-react";
import { useCopy, useLocale, type Locale } from "@/docs/locale";
import { ROLE_NAMES, useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import { sessionFor } from "@/fixtures";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { TopBar, type TopBarCopy } from "./TopBar";

const COPY: Record<Locale, TopBarCopy & { notifications: string }> = {
  es: { search: "Buscar", userMenu: "Menú de usuario", profile: "Perfil", preferences: "Preferencias", signOut: "Cerrar sesión", notifications: "Notificaciones" },
  en: { search: "Search", userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out", notifications: "Notifications" },
};

type DemoProps = { defaultOpen?: boolean; withActions?: boolean };

function Demo({ defaultOpen, withActions }: DemoProps) {
  const { notifications, ...copy } = useCopy(COPY);
  const role = useRole();
  const session = sessionFor(role);
  return (
    <div className="h-full min-h-72 bg-page">
      <TopBar
        siteName={session.site.name}
        user={session.user}
        detail={ROLE_NAMES[role][useLocale()]}
        copy={copy}
        defaultOpen={defaultOpen}
        actions={withActions ? <IconButton icon={Bell} label={notifications} /> : undefined}
      />
    </div>
  );
}

const meta = {
  title: "03 Organisms/TopBar",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The workspace header: site name, search (a button with text, an icon button on narrow containers), an optional actions slot and the user menu. The menu is a disclosure (`aria-expanded` and `aria-controls`) with profile, preferences and sign out; Escape closes it.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const MenuOpen: Story = { args: { defaultOpen: true } };
export const WithActions: Story = { args: { withActions: true } };
export const Mobile: Story = { args: { defaultOpen: true }, decorators: [inViewport("mobile")] };
export const Tablet: Story = { args: { withActions: true }, decorators: [inViewport("tablet")] };
export const Desktop: Story = { args: { withActions: true }, decorators: [inViewport("desktop")] };
