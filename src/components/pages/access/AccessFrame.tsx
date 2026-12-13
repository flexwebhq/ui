// The workspace frame of every users-and-access page: the #7 WorkspaceShell with the session and apps from the API,
// the users app active, and the page states that do not depend on the page's own data (loading, error, no permission).
import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { Heading, Text } from "@/components/atoms";
import { Alert, EmptyState, Skeleton } from "@/components/molecules";
import { WorkspaceShell } from "@/components/templates";
import { useCopy, useLocale } from "@/docs/locale";
import { ROLE_NAMES } from "@/docs/role";
import { withAccessMenu } from "@/fixtures/access";
import type { App, Session } from "@/fixtures/types";
import { all, useApi } from "./useApi";

export type AccessSection = "users" | "roles" | "groups" | "audit";

export type AccessFrameProps = {
  section: AccessSection;
  title: string;
  description?: ReactNode;
  /** Page actions next to the title, for example "Invite". */
  actions?: ReactNode;
  /** Shown under the top bar, for example the "View as" banner. */
  banner?: ReactNode;
  /** The page body, rendered only for a session that may manage users. */
  children: (session: Session) => ReactNode;
};

const SHELL = {
  es: {
    rail: "Apps", tabs: "Pestañas", menu: "menú", noMenu: "Menú", openMenu: "Abrir menú", closeMenu: "Cerrar menú", collapse: "Contraer barra lateral", expand: "Expandir barra lateral",
    sidebar: { loading: "Cargando el menú", emptyTitle: "Sin entradas", noPermissionTitle: "Sin acceso", noPermissionDescription: "Tu rol no incluye esta app." },
    topBar: { search: "Buscar", userMenu: "Menú de usuario", profile: "Perfil", preferences: "Preferencias", signOut: "Salir" },
    environment: { production: "Producción", staging: "Pruebas", development: "Desarrollo" },
    pending: (n: number) => `${n} cambios pendientes`, tasks: (n: number) => `${n} tareas`, agent: { idle: "Agente en reposo", working: "Agente trabajando", offline: "Agente sin conexión" },
    status: "Estado del espacio",
    panel: { title: "Agente", open: "Abrir el agente", close: "Cerrar el agente", messages: "Mensajes", composer: "Escribe al agente", send: "Enviar", working: "El agente está trabajando…" },
    loading: "Cargando la página", errorTitle: "No se pudo cargar la página", errorBody: "Reintenta en unos minutos.", user: "Usuario",
    deniedTitle: "No tienes permiso para ver esta página", deniedBody: "Usuarios y permisos es solo para quien administra el sitio. Pide acceso a un administrador.",
  },
  en: {
    rail: "Apps", tabs: "Tabs", menu: "menu", noMenu: "Menu", openMenu: "Open menu", closeMenu: "Close menu", collapse: "Collapse sidebar", expand: "Expand sidebar",
    sidebar: { loading: "Loading the menu", emptyTitle: "No entries", noPermissionTitle: "No access", noPermissionDescription: "Your role does not include this app." },
    topBar: { search: "Search", userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out" },
    environment: { production: "Production", staging: "Staging", development: "Development" },
    pending: (n: number) => `${n} pending changes`, tasks: (n: number) => `${n} tasks`, agent: { idle: "Agent idle", working: "Agent working", offline: "Agent offline" },
    status: "Workspace status",
    panel: { title: "Agent", open: "Open the agent", close: "Close the agent", messages: "Messages", composer: "Message the agent", send: "Send", working: "The agent is working…" },
    loading: "Loading the page", errorTitle: "Could not load the page", errorBody: "Try again in a few minutes.", user: "User",
    deniedTitle: "You do not have permission to see this page", deniedBody: "Users and permissions is only for whoever manages the site. Ask an administrator for access.",
  },
};

/** Whether a session may open the users-and-access pages (`users:manage`, site admins only in the demo). */
export const canManageUsers = (session: Session) => session.permissions.includes("users:manage");

export function AccessFrame({ section, title, description, actions, banner, children }: AccessFrameProps) {
  const locale = useLocale();
  const text = useCopy(SHELL);
  const state = all<[Session, App[]]>(useApi<Session>("/api/v1/session", false), useApi<App[]>("/api/v1/apps"));
  const session = state.status === "data" ? state.data[0] : undefined;
  const apps = state.status === "data" ? withAccessMenu(state.data[1], locale) : [];
  const usersApp = apps.find((app) => app.id === "users");
  const entry = usersApp?.menu.find((item) => item.id === section);

  let main: ReactNode;
  if (state.status === "loading") main = <Skeleton label={text.loading} lines={8} className="p-6" />;
  else if (state.status === "error")
    main = (
      <div className="p-6">
        <Alert tone="bad" title={text.errorTitle}>{text.errorBody}</Alert>
      </div>
    );
  else if (!session || !canManageUsers(session) || !usersApp)
    main = <EmptyState icon={Lock} title={text.deniedTitle} description={text.deniedBody} headingLevel={1} className="py-16" />;
  else
    main = (
      <div className="grid gap-5 p-6 @max-sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <Heading level={1} size="xl">{title}</Heading>
            {description && <Text tone="muted">{description}</Text>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {children(session)}
      </div>
    );

  return (
    <WorkspaceShell
      apps={apps}
      activeAppId="users"
      activeEntryId={entry?.id}
      tabs={entry ? [{ id: `tab-${section}`, appId: "users", label: entry.label, href: entry.path }] : []}
      activeTabId={`tab-${section}`}
      user={session?.user ?? { name: text.user, avatarUrl: null }}
      userDetail={session && ROLE_NAMES[session.role][locale]}
      site={{ name: session?.site.name ?? "Flexweb", environment: session?.site.environment ?? "development" }}
      pendingChanges={0}
      runningTasks={0}
      agentState="closed"
      agentMessages={[]}
      loading={state.status === "loading"}
      banner={banner}
      copy={{
        rail: text.rail, tabs: text.tabs, menuLabel: (name) => (name ? `${name} ${text.menu}` : text.noMenu),
        openMenu: text.openMenu, closeMenu: text.closeMenu, collapseMenu: text.collapse, expandMenu: text.expand,
        sidebar: { label: text.noMenu, ...text.sidebar }, topBar: text.topBar,
        bottomBar: { label: text.status, environment: text.environment, pending: text.pending, tasks: text.tasks, agent: text.agent },
        agent: text.panel,
      }}
    >
      {main}
    </WorkspaceShell>
  );
}
