// The workspace frame of every users-and-access page: the #7 WorkspaceShell with the session and apps from the API,
// the users app active, and the page states that do not depend on the page's own data (loading, error, no permission).
import { Lock } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Heading, Text } from "@/components/atoms";
import { Alert, EmptyState, Skeleton } from "@/components/molecules";
import { WorkspaceShell } from "@/components/templates";
import { useCopy, useLocale } from "@/docs/locale";
import { ROLE_NAMES } from "@/docs/role";
import { useWorkspaceCopy } from "@/docs/workspace-copy";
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
    loading: "Cargando la página", errorTitle: "No se pudo cargar la página", errorBody: "Reintenta en unos minutos.", user: "Usuario",
    deniedTitle: "No tienes permiso para ver esta página", deniedBody: "Usuarios y permisos es solo para quien administra el sitio. Pide acceso a un administrador.",
  },
  en: {
    loading: "Loading the page", errorTitle: "Could not load the page", errorBody: "Try again in a few minutes.", user: "User",
    deniedTitle: "You do not have permission to see this page", deniedBody: "Users and permissions is only for whoever manages the site. Ask an administrator for access.",
  },
};

/** Whether a session may open the users-and-access pages (`users:manage`, site admins only in the demo). */
export const canManageUsers = (session: Session) => session.permissions.includes("users:manage");

export function AccessFrame({ section, title, description, actions, banner, children }: AccessFrameProps) {
  const locale = useLocale();
  const text = useCopy(SHELL);
  const workspace = useWorkspaceCopy();
  // The shell's light/dark toggle (#7) switches the root `data-mode`, like the toolbar Mode.
  const [mode, setMode] = useState<"light" | "dark">(() => (document.documentElement.dataset.mode === "dark" ? "dark" : "light"));
  const toggleMode = () => {
    const next = mode === "dark" ? "light" : "dark";
    document.documentElement.dataset.mode = next;
    setMode(next);
  };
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
      runningJobs={0}
      unreadNotifications={0}
      mode={mode}
      onToggleMode={toggleMode}
      defaultAgentMode="closed"
      agentMessages={[]}
      loading={state.status === "loading"}
      banner={banner}
      copy={workspace}
    >
      {main}
    </WorkspaceShell>
  );
}
