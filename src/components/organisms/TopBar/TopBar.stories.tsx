import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { useCopy, useLocale, type Locale } from "@/docs/locale";
import { ROLE_NAMES, useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import { sessionFor, type Site } from "@/fixtures";
import { TopBar, type TopBarCopy } from "./TopBar";

const TOP_BAR_COPY: Record<Locale, TopBarCopy> = {
  es: {
    context: "Contexto", environment: { production: "Producción", staging: "Pruebas", development: "Desarrollo" },
    changesets: (n) => (n === 1 ? "1 cambio pendiente" : `${n} cambios pendientes`), jobs: (n) => (n === 1 ? "1 tarea" : `${n} tareas`),
    agent: "Copiloto", toLight: "Cambiar a modo claro", toDark: "Cambiar a modo oscuro",
    notifications: (n) => (n ? `Notificaciones, ${n} sin leer` : "Notificaciones"),
    userMenu: "Menú de usuario", profile: "Perfil", preferences: "Preferencias", signOut: "Cerrar sesión",
  },
  en: {
    context: "Context", environment: { production: "Production", staging: "Staging", development: "Development" },
    changesets: (n) => (n === 1 ? "1 pending change" : `${n} pending changes`), jobs: (n) => (n === 1 ? "1 job" : `${n} jobs`),
    agent: "Copilot", toLight: "Switch to light mode", toDark: "Switch to dark mode",
    notifications: (n) => (n ? `Notifications, ${n} unread` : "Notifications"),
    userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out",
  },
};

type DemoProps = { environment?: Site["environment"]; pendingChanges?: number; runningJobs?: number; unread?: number; withUser?: boolean; defaultOpen?: boolean };

function Demo({ environment = "staging", pendingChanges = 2, runningJobs = 0, unread = 3, withUser = false, defaultOpen }: DemoProps) {
  const copy = useCopy(TOP_BAR_COPY);
  const role = useRole();
  const session = sessionFor(role);
  const [agentOpen, setAgentOpen] = useState(false);
  // The toggle writes `data-mode` on <html>, the same switch the Mode toolbar uses.
  const [mode, setMode] = useState<"light" | "dark">(() => (document.documentElement.dataset.mode === "dark" ? "dark" : "light"));
  const toggleMode = () => {
    const next = mode === "dark" ? "light" : "dark";
    document.documentElement.dataset.mode = next;
    setMode(next);
  };
  return (
    <div className="h-full min-h-72 bg-page p-2">
      <TopBar
        siteName={session.site.name}
        environment={environment}
        pendingChanges={pendingChanges}
        runningJobs={runningJobs}
        unreadNotifications={unread}
        mode={mode}
        agentOpen={agentOpen}
        user={withUser ? session.user : undefined}
        detail={ROLE_NAMES[role][useLocale()]}
        copy={copy}
        defaultOpen={defaultOpen}
        onAgent={() => setAgentOpen(!agentOpen)}
        onToggleMode={toggleMode}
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
        component: [
          "The workspace header, a rounded card. It replaces the old bottom bar.",
          "- **Left, context chips**: site, environment (dot + label), pending changesets (a button that opens them), running jobs (a spinner while any runs), then any extra context (app or record).",
          "- **Right, global actions**: the agent button (`aria-pressed` while the agent is visible), the light/dark toggle (named after the mode it switches to) and notifications with an unread dot (the count is in the accessible name).",
          "- The optional user menu is a disclosure (`aria-expanded`, `aria-controls`, Escape closes it); in the shell the avatar lives in the rail instead.",
          "- Below `@xl` the chip texts hide and the icons keep their accessible names.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Production: Story = { args: { environment: "production", pendingChanges: 0, unread: 0 } };
export const JobsRunning: Story = { args: { runningJobs: 2 } };
export const WithUserMenu: Story = { args: { withUser: true, defaultOpen: true } };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Tablet: Story = { args: { runningJobs: 1 }, decorators: [inViewport("tablet")] };
export const Desktop: Story = { args: { runningJobs: 1 }, decorators: [inViewport("desktop")] };
