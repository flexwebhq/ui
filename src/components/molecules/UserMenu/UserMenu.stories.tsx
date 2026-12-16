import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy, useLocale, type Locale } from "@/docs/locale";
import { ROLE_NAMES, useRole } from "@/docs/role";
import { sessionFor } from "@/fixtures";
import { UserMenu, type UserMenuCopy } from "./UserMenu";

const COPY: Record<Locale, UserMenuCopy> = {
  es: { userMenu: "Menú de usuario", profile: "Perfil", preferences: "Preferencias", signOut: "Cerrar sesión" },
  en: { userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out" },
};

function Demo({ compact, defaultOpen }: { compact?: boolean; defaultOpen?: boolean }) {
  const role = useRole();
  const session = sessionFor(role);
  return (
    <div className={compact ? "flex h-72 items-end bg-page p-2" : "flex h-72 justify-end bg-page p-2"}>
      <UserMenu user={session.user} detail={ROLE_NAMES[role][useLocale()]} copy={useCopy(COPY)} compact={compact} placement={compact ? "beside" : "below"} defaultOpen={defaultOpen} />
    </div>
  );
}

const meta = {
  title: "02 Molecules/UserMenu",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The user's avatar as a disclosure (`aria-expanded`, `aria-controls`; Escape closes it) with profile, preferences and sign out. `compact` shows only the avatar (the rail) and opens `beside` it; the full chip opens `below` (a top bar).",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
export const CompactOpen: Story = { args: { compact: true, defaultOpen: true } };
