import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useCopy, useLocale, type Locale } from "@/docs/locale";
import { ROLE_NAMES, useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import { appsFor, sessionFor } from "@/fixtures";
import { Rail, type RailCopy } from "./Rail";

const COPY: Record<Locale, RailCopy & { label: string }> = {
  es: {
    label: "Aplicaciones", workspace: "Espacio de trabajo", settings: "Ajustes", organization: "Organización", help: "Ayuda",
    collapse: "Contraer barra lateral", expand: "Expandir barra lateral",
    userMenu: "Menú de usuario", profile: "Perfil", preferences: "Preferencias", signOut: "Cerrar sesión",
  },
  en: {
    label: "Apps", workspace: "Workspace", settings: "Settings", organization: "Organization", help: "Help",
    collapse: "Collapse sidebar", expand: "Expand sidebar",
    userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out",
  },
};
const GROUPS = [["website", "pages", "forms"], ["crm", "quotes"], ["users", "account"]];

type DemoProps = { orientation?: "vertical" | "horizontal"; empty?: boolean; activeAppId?: string; chrome?: boolean; userMenuOpen?: boolean };

function Demo({ orientation, empty, activeAppId, chrome = true, userMenuOpen }: DemoProps) {
  const { label, ...copy } = useCopy(COPY);
  const role = useRole();
  const locale = useLocale();
  const apps = appsFor(role, locale);
  const [collapsed, setCollapsed] = useState(false);
  const logo = (
    <span role="img" aria-label="Flexweb" className="flex size-8 items-center justify-center rounded-md bg-ink text-sm font-semibold text-page">
      F
    </span>
  );
  return (
    <div className={orientation === "horizontal" ? "w-full border-t border-line bg-surface p-1" : "inline-flex h-[34rem] bg-page p-2"}>
      <Rail
        apps={empty ? [] : apps}
        label={label}
        orientation={orientation}
        groups={GROUPS}
        activeAppId={activeAppId ?? apps[1]?.id}
        hrefFor={(app) => `#${app.id}`}
        chrome={chrome ? { copy, logo, user: sessionFor(role).user, userDetail: ROLE_NAMES[role][locale], collapsed, onToggleCollapse: () => setCollapsed(!collapsed), defaultUserMenuOpen: userMenuOpen } : undefined}
      />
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
          [
            "The app switcher. It renders the apps it receives (already filtered by the ACL; it never checks permissions): switch the Role toolbar to see apps appear and disappear.",
            "- **Vertical**: icons without visible labels (the app name is the accessible name and tooltip), grouped by spacing (`groups`), the active app on a grey background.",
            "- **Chrome** (vertical only): logo and the sidebar collapse button on top; settings, organization, help and the avatar menu (**UserMenu**, opening beside it) at the bottom.",
            "- **Horizontal**: the mobile bottom navigation, icon above a short label, no chrome.",
          ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {};
export const Horizontal: Story = { args: { orientation: "horizontal" } };
export const AppsOnly: Story = { args: { chrome: false } };
export const UserMenuOpen: Story = { args: { userMenuOpen: true } };
export const NoActiveApp: Story = { args: { activeAppId: "none" } };
export const NoApps: Story = { args: { empty: true } };
export const Mobile: Story = { args: { orientation: "horizontal" }, decorators: [inViewport("mobile")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
