import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileQuestion, Lock } from "lucide-react";
import { delay, http, HttpResponse } from "msw";
import { useEffect, useState, type ReactNode } from "react";
import { Heading, Text } from "@/components/atoms";
import { Alert, Banner, EmptyState, Skeleton } from "@/components/molecules";
import { useCopy, useLocale } from "@/docs/locale";
import { ROLE_NAMES, useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import { appsFor, sessionFor, type App, type Session } from "@/fixtures";
import { WorkspaceShell, type WorkspaceShellProps } from "./WorkspaceShell";

// Content, business and people apps, separated by spacing in the rail.
const APP_GROUPS = [["website", "pages", "forms"], ["crm", "quotes"], ["users", "account"]];

type State = { status: "loading" } | { status: "error" } | { status: "data"; session: Session; apps: App[] };
type DemoProps = {
  activeAppId?: string;
  environment?: Session["site"]["environment"];
  agentMode?: WorkspaceShellProps["defaultAgentMode"];
  agentWorking?: boolean;
  canvas?: boolean;
  defaultCollapsed?: boolean;
  defaultDrawerOpen?: boolean;
  banner?: boolean;
};

// Data comes through MSW, with the toolbar language; the Role toolbar changes the apps, so the rail, sidebar and tabs change.
function ShellDemo({ activeAppId, environment, agentMode = "closed", agentWorking = false, canvas = false, defaultCollapsed, defaultDrawerOpen, banner }: DemoProps) {
  const locale = useLocale();
  const role = useRole();
  const [state, setState] = useState<State>({ status: "loading" });
  // The mode toggle writes `data-mode` on <html>, the same switch the Mode toolbar uses.
  const [mode, setMode] = useState<"light" | "dark">(() => (document.documentElement.dataset.mode === "dark" ? "dark" : "light"));
  const toggleMode = () => {
    const next = mode === "dark" ? "light" : "dark";
    document.documentElement.dataset.mode = next;
    setMode(next);
  };
  const text = useCopy({
    es: {
      railChrome: { workspace: "Espacio de trabajo", settings: "Ajustes", organization: "Organización", help: "Ayuda" },
      rail: "Apps", tabs: "Pestañas", menu: "menú", noMenu: "Menú", openMenu: "Abrir menú", closeMenu: "Cerrar menú", collapse: "Contraer barra lateral", expand: "Expandir barra lateral",
      sidebar: { loading: "Cargando el menú", emptyTitle: "Sin entradas", noPermissionTitle: "Sin acceso", noPermissionDescription: "Tu rol no incluye esta app." },
      topBar: {
        context: "Contexto", environment: { production: "Producción", staging: "Pruebas", development: "Desarrollo" },
        changesets: (n: number) => (n === 1 ? "1 cambio pendiente" : `${n} cambios pendientes`), jobs: (n: number) => (n === 1 ? "1 tarea" : `${n} tareas`),
        agent: "Copiloto", toLight: "Cambiar a modo claro", toDark: "Cambiar a modo oscuro",
        notifications: (n: number) => (n ? `Notificaciones, ${n} sin leer` : "Notificaciones"),
        userMenu: "Menú de usuario", profile: "Perfil", preferences: "Preferencias", signOut: "Cerrar sesión",
      },
      panel: {
        title: "Agente", open: "Abrir el agente", shortcut: "⌘L", close: "Cerrar el agente", messages: "Mensajes", composer: "Escribe al agente", send: "Enviar", working: "El agente está trabajando…",
        aclNote: "Uso los mismos datos que ves", newChat: "Nuevo chat", history: "Historial", modeSwitch: "Cambiar de modo", toLead: "Conversar en grande", toSide: "Agente al lado", greeting: (name: string) => `Hola, ${name}`,
        capabilities: "Puedo buscar y resumir con tus permisos.", agentLabel: "AGENTE", jumpToLatest: "Ir al último", attach: "Adjuntar", dictate: "Dictar", model: "Modelo", contextLabel: "Contexto actual", hint: "⌘L para alternar · Enter para enviar",
      },
      canvas: { title: "Vista previa", count: (n: number) => (n === 1 ? "1 cambio propuesto" : `${n} cambios propuestos`), list: "Cambios propuestos", removed: "quitado", added: "añadido", approve: "Aprobar", discard: "Descartar" },
      changes: [{ id: "1", label: "Monto · Señalética norte", before: "$4,000", after: "$4,800" }, { id: "2", label: "Etapa · Señalética norte", before: "Propuesta", after: "Negociación" }],
      messages: [{ id: "1", from: "user" as const, text: "Resume los tratos de la semana." }, { id: "2", from: "agent" as const, text: "Hay 3 tratos nuevos y 1 cerrado." }],
      title: "Resumen", intro: "Contenido de demostración dentro del único <main> del espacio.", loadingMain: "Cargando el espacio", errorTitle: "No se pudo cargar el espacio", errorBody: "Reintentá en unos minutos.",
      denied: "No tienes acceso a esta app", deniedBody: "Pide a un administrador que te la asigne.", empty: "Nada que mostrar todavía", banner: "Estás en el entorno de pruebas: nada se publica.", user: "Usuario",
    },
    en: {
      railChrome: { workspace: "Workspace", settings: "Settings", organization: "Organization", help: "Help" },
      rail: "Apps", tabs: "Tabs", menu: "menu", noMenu: "Menu", openMenu: "Open menu", closeMenu: "Close menu", collapse: "Collapse sidebar", expand: "Expand sidebar",
      sidebar: { loading: "Loading the menu", emptyTitle: "No entries", noPermissionTitle: "No access", noPermissionDescription: "Your role does not include this app." },
      topBar: {
        context: "Context", environment: { production: "Production", staging: "Staging", development: "Development" },
        changesets: (n: number) => (n === 1 ? "1 pending change" : `${n} pending changes`), jobs: (n: number) => (n === 1 ? "1 job" : `${n} jobs`),
        agent: "Copilot", toLight: "Switch to light mode", toDark: "Switch to dark mode",
        notifications: (n: number) => (n ? `Notifications, ${n} unread` : "Notifications"),
        userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out",
      },
      panel: {
        title: "Agent", open: "Open the agent", shortcut: "⌘L", close: "Close the agent", messages: "Messages", composer: "Message the agent", send: "Send", working: "The agent is working…",
        aclNote: "I use the same data you see", newChat: "New chat", history: "History", modeSwitch: "Switch mode", toLead: "Lead with the agent", toSide: "Agent to the side", greeting: (name: string) => `Hi, ${name}`,
        capabilities: "I can search and summarize within your permissions.", agentLabel: "AGENT", jumpToLatest: "Jump to latest", attach: "Attach", dictate: "Dictate", model: "Model", contextLabel: "Current context", hint: "⌘L to toggle · Enter to send",
      },
      canvas: { title: "Preview", count: (n: number) => (n === 1 ? "1 proposed change" : `${n} proposed changes`), list: "Proposed changes", removed: "removed", added: "added", approve: "Approve", discard: "Discard" },
      changes: [{ id: "1", label: "Amount · North signage", before: "$4,000", after: "$4,800" }, { id: "2", label: "Stage · North signage", before: "Proposal", after: "Negotiation" }],
      messages: [{ id: "1", from: "user" as const, text: "Summarize this week's deals." }, { id: "2", from: "agent" as const, text: "3 new deals and 1 closed." }],
      title: "Overview", intro: "Demo content inside the workspace's only <main>.", loadingMain: "Loading the workspace", errorTitle: "Could not load the workspace", errorBody: "Try again in a few minutes.",
      denied: "You have no access to this app", deniedBody: "Ask an administrator to grant it.", empty: "Nothing to show yet", banner: "You are on staging: nothing is published.", user: "User",
    },
  });
  useEffect(() => {
    let live = true;
    const get = (path: string) =>
      fetch(path, { headers: { "accept-language": locale } }).then((response) => {
        if (!response.ok) throw new Error(`${path}: ${response.status}`);
        return response.json();
      });
    Promise.all([get("/api/v1/session"), get("/api/v1/apps")])
      .then(([session, apps]) => live && setState({ status: "data", session, apps: apps.data }))
      .catch(() => live && setState({ status: "error" }));
    return () => {
      live = false;
    };
  }, [locale, role]);

  const apps = state.status === "data" ? state.apps : [];
  const session = state.status === "data" ? state.session : undefined;
  const activeId = activeAppId ?? apps[0]?.id ?? "";
  const active = apps.find((app) => app.id === activeId);
  // Tabs of every demo app; the shell drops the ones whose app is not visible.
  const tabs = appsFor("site-admin", locale).map((app) => ({ id: `tab-${app.id}`, appId: app.id, label: app.menu[0]!.label, href: app.menu[0]!.path }));
  let main: ReactNode;
  if (state.status === "loading") main = <Skeleton label={text.loadingMain} lines={6} className="p-6" />;
  else if (state.status === "error") main = <div className="p-6"><Alert tone="bad" title={text.errorTitle}>{text.errorBody}</Alert></div>;
  else if (!active) main = <EmptyState icon={Lock} title={text.denied} description={text.deniedBody} />;
  else
    main = (
      <div className="grid gap-4 p-6 @max-sm:p-4">
        <Heading level={1} size="xl">{`${active.name} · ${text.title}`}</Heading>
        <Text tone="muted">{text.intro}</Text>
        <EmptyState icon={FileQuestion} title={text.empty} headingLevel={2} />
      </div>
    );
  const env = environment ?? session?.site.environment ?? "development";
  return (
    <WorkspaceShell
      apps={apps}
      activeAppId={activeId}
      appGroups={APP_GROUPS}
      activeEntryId={active?.menu[0]?.id}
      tabs={tabs}
      activeTabId={`tab-${activeId}`}
      user={session?.user ?? { name: text.user, avatarUrl: null }}
      userDetail={session && ROLE_NAMES[session.role][locale]}
      site={{ name: session?.site.name ?? "Flexweb", environment: env }}
      pendingChanges={2}
      runningJobs={agentWorking ? 1 : 0}
      unreadNotifications={3}
      mode={mode}
      onToggleMode={toggleMode}
      defaultAgentMode={agentMode}
      agentWorking={agentWorking}
      canvasChanges={canvas ? text.changes : undefined}
      agentMessages={text.messages}
      loading={state.status === "loading"}
      defaultCollapsed={defaultCollapsed}
      defaultDrawerOpen={defaultDrawerOpen}
      banner={banner ? <Banner>{text.banner}</Banner> : undefined}
      copy={{
        rail: text.rail, tabs: text.tabs, railChrome: text.railChrome, menuLabel: (name) => (name ? `${name} ${text.menu}` : text.noMenu),
        openMenu: text.openMenu, closeMenu: text.closeMenu, collapseMenu: text.collapse, expandMenu: text.expand,
        sidebar: { label: text.noMenu, ...text.sidebar }, topBar: text.topBar,
        agent: text.panel, canvas: text.canvas,
      }}
    >
      {main}
    </WorkspaceShell>
  );
}

const meta = {
  title: "04 Templates/WorkspaceShell",
  component: ShellDemo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "The workspace: the **TopBar** card (context chips: environment, pending changesets, jobs; global actions: agent, light/dark, notifications), app **Rail**, **Sidebar** of the active app, **WorkspaceTabs**, one `<main>`, **AgentPanel** (with **AgentCanvas** in lead mode) and an optional banner slot. There is no bottom bar (owner direction, 2026-12-16). It lays out with container queries on its own width.",
          "- From `@3xl` the **Rail** is a full-height column: logo and the sidebar collapse button on top (collapsed by default on tablet), app icons grouped by spacing (active on grey), settings, organization, help and the avatar menu at the bottom. Below it the rail becomes the bottom navigation, the user menu moves to the top bar and the sidebar is a drawer opened from the menu button (`aria-expanded`, `aria-controls`).",
          "- **ACL rule**: the shell takes the visible `apps` and never checks permissions. Rail, sidebar and tabs all follow that list, so an app that is not in it appears nowhere; if the active app is missing the sidebar shows its no-permission state. Change the Role toolbar, or see *Without CRM*.",
          "- **Agent, three modes of one conversation** (`defaultAgentMode`): *closed* is a floating \"Copiloto ⌘L\" pill; *side* is a full-height right panel that pushes the content (below `@3xl` it overlays); *lead* makes the conversation the wide left column and the app view a **canvas** on the right, where the agent's proposed changes preview as diffs (`canvasChanges`) and are approved or discarded (`onApproveChanges`, `onDiscardChanges`). The top bar button and **⌘L / Ctrl+L** toggle closed and the last open mode; the panel header button switches side and lead. The messages and the composer draft survive every switch, and `data-agent-mode` on the root tells the current mode.",
          "- In every mode the agent only sees what the user's ACL allows; the panel header says so.",
          "- Data arrives through MSW (`/api/v1/session`, `/api/v1/apps`) in the toolbar language; stories cover data, loading, error, no permission, agent modes, staging banner and three viewports.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof ShellDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

// The site admin's session and apps minus CRM, whatever the Role toolbar says.
const withoutCrm = {
  msw: {
    handlers: {
      fixtures: [
        http.get("*/api/v1/session", () => HttpResponse.json(sessionFor("site-admin"))),
        http.get("*/api/v1/apps", ({ request }) =>
          HttpResponse.json({ data: appsFor("site-admin", request.headers.get("accept-language")?.startsWith("en") ? "en" : "es").filter((app) => app.id !== "crm") }),
        ),
      ],
    },
  },
};

export const Data: Story = { args: { activeAppId: "crm" }, decorators: [inViewport("desktop")] };
export const Tablet: Story = { args: { activeAppId: "crm", defaultCollapsed: true }, decorators: [inViewport("tablet")] };
export const Mobile: Story = { args: { activeAppId: "crm" }, decorators: [inViewport("mobile")] };
export const MobileDrawerOpen: Story = { args: { activeAppId: "crm", defaultDrawerOpen: true }, decorators: [inViewport("mobile")] };
export const Loading: Story = {
  decorators: [inViewport("desktop")],
  parameters: { msw: { handlers: { fixtures: [http.get("*/api/v1/*", () => delay("infinite"))] } } },
};
export const Failure: Story = {
  decorators: [inViewport("desktop")],
  name: "Error",
  parameters: { msw: { handlers: { fixtures: [http.get("*/api/v1/*", () => new HttpResponse(null, { status: 500 }))] } } },
};
export const NoPermission: Story = { args: { activeAppId: "crm" }, decorators: [inViewport("desktop")], parameters: withoutCrm };
export const AgentClosed: Story = { args: { activeAppId: "crm", agentMode: "closed" }, decorators: [inViewport("desktop")] };
export const AgentSide: Story = { args: { activeAppId: "crm", agentMode: "side" }, decorators: [inViewport("desktop")] };
export const AgentLead: Story = { args: { activeAppId: "crm", agentMode: "lead", canvas: true }, decorators: [inViewport("desktop")] };
export const AgentLeadTablet: Story = { args: { activeAppId: "crm", agentMode: "lead", canvas: true, defaultCollapsed: true }, decorators: [inViewport("tablet")] };
export const AgentLeadMobile: Story = { args: { activeAppId: "crm", agentMode: "lead", canvas: true }, decorators: [inViewport("mobile")] };
export const AgentWorking: Story = { args: { activeAppId: "crm", agentMode: "side", agentWorking: true }, decorators: [inViewport("desktop")] };
export const StagingBanner: Story = { args: { activeAppId: "crm", environment: "staging", banner: true }, decorators: [inViewport("desktop")] };
export const WithoutCRM: Story = { args: { activeAppId: "pages" }, decorators: [inViewport("desktop")], parameters: withoutCrm };
