import { APPS } from "./apps";
import type { App, AppFixture, Locale, Permission, RoleId, Session, Site } from "./types";

export const ROLES: RoleId[] = ["site-admin", "editor", "salesperson", "manager", "external-client"];

const SITE: Site = { id: "site_icyp", name: "ICYP", environment: "staging" };
const every = APPS.flatMap((app) => app.menu.map((entry) => entry.permission));

const SESSIONS: Record<RoleId, Session> = {
  "site-admin": {
    user: { id: "usr_ana", name: "Ana Martínez", email: "ana@example.com", avatarUrl: null },
    role: "site-admin",
    site: SITE,
    permissions: [...new Set(every)],
  },
  editor: {
    user: { id: "usr_bruno", name: "Bruno Díaz", email: "bruno@example.com", avatarUrl: null },
    role: "editor",
    site: SITE,
    permissions: ["website:read", "website:write", "pages:read", "pages:write", "forms:read", "forms:write", "account:read"],
  },
  salesperson: {
    user: { id: "usr_carla", name: "Carla Gómez", email: "carla@example.com", avatarUrl: null },
    role: "salesperson",
    site: SITE,
    permissions: ["crm:read", "crm:write", "quotes:read", "quotes:write", "account:read"],
  },
  manager: {
    user: { id: "usr_diego", name: "Diego Herrera", email: "diego@example.com", avatarUrl: null },
    role: "manager",
    site: SITE,
    permissions: ["crm:read", "crm:write", "crm:manage", "quotes:read", "forms:read", "account:read"],
  },
  "external-client": {
    user: { id: "usr_elena", name: "Elena Ruiz", email: "elena@example.com", avatarUrl: null },
    role: "external-client",
    site: SITE,
    permissions: ["quotes:read", "account:read"],
  },
};

export function sessionFor(role: RoleId): Session {
  return SESSIONS[role];
}

export function can(permissions: readonly Permission[], permission: Permission): boolean {
  return permissions.includes(permission);
}

/** The apps a permission list shows: only granted menu entries; an app with none appears nowhere. */
export function visibleApps(apps: readonly AppFixture[], permissions: readonly Permission[]): AppFixture[] {
  return apps
    .map((app) => ({ ...app, menu: app.menu.filter((entry) => can(permissions, entry.permission)) }))
    .filter((app) => app.menu.length > 0);
}

/** What `GET /api/v1/apps` returns for a role: the visible apps with the copy of one language. */
export function appsFor(role: RoleId, locale: Locale, catalog: readonly AppFixture[] = APPS): App[] {
  return visibleApps(catalog, sessionFor(role).permissions).map((app) => ({
    ...app,
    name: app.name[locale],
    menu: app.menu.map((entry) => ({ ...entry, label: entry.label[locale] })),
  }));
}
