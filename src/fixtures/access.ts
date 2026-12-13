// F3 fixtures: the people, roles, record groups, Quotiva clients and audit of the ICYP demo site, and the MSW handlers
// of the users-and-access API. Additive to the shared fixtures (the five demo sessions keep their ids and names).
import { http, HttpResponse } from "msw";
import { visibleClients } from "./acl";
import { RESOURCES, TEAMS } from "./access-catalog";
import type { AccessRole, AuditEntry, Invitation, QuotivaClient, RecordGroup, SiteUser, ViewAsSession } from "./access-types";
import type { App, Locale, MenuEntry } from "./types";

export { RESOURCES, TEAMS };

const all = { kind: "named", id: "all" } as const;
const own = { kind: "named", id: "own" } as const;
const team = { kind: "named", id: "team" } as const;
const every = (actions: string[]) => Object.fromEntries(actions.map((action) => [action, "allow"]));

export const ACCESS_ROLES: AccessRole[] = [
  {
    id: "site-admin",
    name: { es: "Administrador del sitio", en: "Site admin" },
    description: { es: "Todo el sitio, incluidos usuarios, roles y auditoría.", en: "The whole site, including users, roles and audit." },
    external: false,
    system: true,
    grants: RESOURCES.map((resource) => ({ resource: resource.id, actions: every(resource.actions), ...(resource.scopes.length > 0 && { scope: all }) })),
    fieldGroups: ["personal-data", "cost-margin"],
  },
  {
    id: "editor",
    name: { es: "Editor", en: "Editor" },
    description: { es: "Edita las páginas del sitio web.", en: "Edits the website pages." },
    external: false,
    grants: [{ resource: "website.pages", actions: { view: "allow", create: "allow", edit: "allow" }, scope: all }],
    fieldGroups: [],
  },
  {
    id: "salesperson",
    name: { es: "Vendedor", en: "Salesperson" },
    description: { es: "Sus propios clientes y cotizaciones.", en: "Their own clients and quotes." },
    external: false,
    grants: [
      { resource: "quotiva.clients", actions: { view: "allow", create: "allow", edit: "allow" }, scope: own },
      { resource: "quotiva.quotes", actions: { view: "allow", create: "allow", edit: "allow" }, scope: own },
    ],
    fieldGroups: ["personal-data"],
  },
  {
    id: "manager",
    name: { es: "Gerente comercial", en: "Sales manager" },
    description: { es: "Clientes y cotizaciones de su equipo; aprueba cotizaciones.", en: "The team's clients and quotes; approves quotes." },
    external: false,
    grants: [
      { resource: "quotiva.clients", actions: { view: "allow", create: "allow", edit: "allow", export: "allow" }, scope: team },
      { resource: "quotiva.quotes", actions: { view: "allow", create: "allow", edit: "allow", approve: "allow" }, scope: team },
    ],
    fieldGroups: ["cost-margin"],
  },
  {
    id: "no-exports",
    name: { es: "Sin exportaciones", en: "No exports" },
    description: { es: "Prohíbe exportar clientes y cotizaciones, aunque otro rol lo permita.", en: "Denies exporting clients and quotes, even if another role allows it." },
    external: false,
    grants: [
      { resource: "quotiva.clients", actions: { export: "deny" } },
      { resource: "quotiva.quotes", actions: { export: "deny" } },
    ],
    fieldGroups: [],
  },
  {
    id: "external-client",
    name: { es: "Cliente externo", en: "External client" },
    description: { es: "Ve sus propias cotizaciones desde el portal.", en: "Sees their own quotes from the portal." },
    external: true,
    grants: [{ resource: "quotiva.quotes", actions: { view: "allow" }, scope: own }],
    fieldGroups: [],
  },
];

const person = (user: Partial<SiteUser> & Pick<SiteUser, "id" | "name" | "email" | "roles">): SiteUser => ({
  phone: null,
  status: "active",
  external: false,
  team: null,
  logins: ["password"],
  twoFactor: false,
  lastSeenAt: "2026-12-12T16:20:00Z",
  ...user,
});

export const ACCESS_USERS: SiteUser[] = [
  person({ id: "usr_ana", name: "Ana Martínez", email: "ana@example.com", roles: ["site-admin"], logins: ["password", "google"], twoFactor: true, lastSeenAt: "2026-12-13T09:05:00Z" }),
  person({ id: "usr_bruno", name: "Bruno Díaz", email: "bruno@example.com", roles: ["editor"], twoFactor: true }),
  person({ id: "usr_carla", name: "Carla Gómez", email: "carla@example.com", phone: "+52 55 1234 5678", roles: ["salesperson"], team: "north", logins: ["password", "phone"] }),
  person({ id: "usr_diego", name: "Diego Herrera", email: "diego@example.com", roles: ["manager"], team: "north", logins: ["google"], twoFactor: true }),
  person({ id: "usr_elena", name: "Elena Ruiz", email: "elena@example.com", roles: ["external-client"], external: true, lastSeenAt: "2026-12-10T11:00:00Z" }),
  person({ id: "usr_fernando", name: "Fernando López", email: "fernando@example.com", roles: [], team: "north", lastSeenAt: null }),
  // Shares Carla's phone: a phone may belong to more than one account.
  person({ id: "usr_gabriela", name: "Gabriela Sosa", email: "gabriela@example.com", phone: "+52 55 1234 5678", roles: ["salesperson", "no-exports"], team: "south", logins: ["phone"] }),
  person({ id: "usr_hugo", name: "Hugo Paz", email: "hugo@example.com", roles: ["salesperson"], team: "south", status: "suspended", lastSeenAt: "2026-09-30T18:00:00Z" }),
];

export const INVITATIONS: Invitation[] = [
  { id: "inv_1", email: "irene@example.com", roles: ["salesperson"], invitedBy: "usr_ana", sentAt: "2026-12-11T10:00:00Z", expiresAt: "2026-12-18T10:00:00Z" },
  { id: "inv_2", email: "compras@cliente.example", roles: ["external-client"], invitedBy: "usr_ana", sentAt: "2026-12-09T15:30:00Z", expiresAt: "2026-12-16T15:30:00Z" },
];

export const CLIENTS: QuotivaClient[] = [
  { id: "cli_1", name: "Panadería La Espiga", city: "Monterrey", owner: "usr_carla" },
  { id: "cli_2", name: "Ferretería El Tornillo", city: "Saltillo", owner: "usr_carla" },
  { id: "cli_3", name: "Clínica Dental Sonrisa", city: "Monterrey", owner: "usr_carla" },
  { id: "cli_4", name: "Taller Mecánico Ruiz", city: "Chihuahua", owner: "usr_fernando" },
  { id: "cli_5", name: "Hotel Sierra Alta", city: "Durango", owner: "usr_fernando" },
  { id: "cli_6", name: "Constructora Norteña", city: "Monterrey", owner: "usr_diego" },
  { id: "cli_7", name: "Café del Puerto", city: "Veracruz", owner: "usr_gabriela" },
  { id: "cli_8", name: "Farmacia San Rafael", city: "Puebla", owner: "usr_gabriela" },
  { id: "cli_9", name: "Escuela Montessori Sol", city: "Oaxaca", owner: "usr_hugo" },
];

export const RECORD_GROUPS: RecordGroup[] = [
  { id: "rg_key", name: { es: "Cuentas clave", en: "Key accounts" }, resource: "quotiva.clients", members: ["cli_3", "cli_6", "cli_8"] },
];

const entry = (item: Omit<AuditEntry, "subject"> & { subject?: string | null }): AuditEntry => ({ subject: null, ...item });

export const AUDIT: AuditEntry[] = [
  entry({ id: "aud_6", at: "2026-12-13T09:12:00Z", actor: "usr_ana", subject: "usr_carla", category: "support", action: "view_as.started", summary: { es: "Vio como Carla Gómez (solo lectura)", en: "Viewed as Carla Gómez (read-only)" }, reason: { es: "Ticket 42: no ve sus clientes", en: "Ticket 42: cannot see her clients" } }),
  entry({ id: "aud_5", at: "2026-12-12T17:40:00Z", actor: "usr_ana", category: "acl", action: "role.updated", summary: { es: "Cambió el rol Gerente comercial", en: "Changed the Sales manager role" }, changes: [{ field: { es: "Clientes · Exportar", en: "Clients · Export" }, before: "—", after: "Mi equipo / My team" }] }),
  entry({ id: "aud_4", at: "2026-12-12T11:02:00Z", actor: "usr_ana", subject: "usr_gabriela", category: "acl", action: "user.roles_changed", summary: { es: "Asignó Sin exportaciones a Gabriela Sosa", en: "Assigned No exports to Gabriela Sosa" }, changes: [{ field: { es: "Roles", en: "Roles" }, before: "Vendedor", after: "Vendedor, Sin exportaciones" }] }),
  entry({ id: "aud_3", at: "2026-12-11T19:30:00Z", actor: "usr_carla", subject: "usr_carla", category: "denial", action: "permission.denied", summary: { es: "Intentó exportar clientes sin permiso", en: "Tried to export clients without permission" } }),
  entry({ id: "aud_2", at: "2026-12-11T10:00:00Z", actor: "usr_ana", category: "acl", action: "invitation.sent", summary: { es: "Invitó a irene@example.com como Vendedor", en: "Invited irene@example.com as Salesperson" } }),
  entry({ id: "aud_1", at: "2026-12-10T08:15:00Z", actor: "usr_carla", subject: "usr_carla", category: "action", action: "quote.created", summary: { es: "Creó la cotización Q-1042", en: "Created quote Q-1042" } }),
];

export const roleById = (id: string): AccessRole => {
  const role = ACCESS_ROLES.find((candidate) => candidate.id === id);
  if (!role) throw new Error(`unknown role ${id}`);
  return role;
};

export const userById = (id: string): SiteUser => {
  const user = ACCESS_USERS.find((candidate) => candidate.id === id);
  if (!user) throw new Error(`unknown user ${id}`);
  return user;
};

const ACCESS_MENU: (Omit<MenuEntry, "label"> & { label: Record<Locale, string> })[] = [
  { id: "users", label: { es: "Usuarios", en: "Users" }, path: "/users", permission: "users:manage" },
  { id: "roles", label: { es: "Roles", en: "Roles" }, path: "/users/roles", permission: "users:manage" },
  { id: "groups", label: { es: "Grupos de registros", en: "Record groups" }, path: "/users/groups", permission: "users:manage" },
  { id: "audit", label: { es: "Auditoría", en: "Audit" }, path: "/users/audit", permission: "users:manage" },
];

/** The users app with its four sections (users, roles, record groups, audit); other apps unchanged. */
export function withAccessMenu(apps: readonly App[], locale: Locale): App[] {
  return apps.map((app) =>
    app.id !== "users"
      ? app
      : { ...app, menu: ACCESS_MENU.map((item) => app.menu.find((known) => known.id === item.id) ?? { ...item, label: item.label[locale] }) },
  );
}

// User changes (PATCH) live until the next reset, so "View as" sees a role assigned a moment before.
let userChanges = new Map<string, Partial<SiteUser>>();
const currentUsers = () => ACCESS_USERS.map((user) => ({ ...user, ...userChanges.get(user.id) }));

/** Forgets the users changed through the API; access stories call it in `beforeEach`. */
export function resetAccessFixtures() {
  userChanges = new Map();
}

let created = 0;
const nextId = (prefix: string) => `${prefix}_new${++created}`;
const now = () => new Date("2026-12-13T10:00:00Z");

/** MSW handlers of the users-and-access API (`parameters.msw.handlers.access`). */
export const accessHandlers = [
  http.get("*/api/v1/users", () => HttpResponse.json({ data: currentUsers() })),
  http.get("*/api/v1/users/:id", ({ params }) => {
    const user = currentUsers().find((candidate) => candidate.id === params.id);
    return user ? HttpResponse.json(user) : new HttpResponse(null, { status: 404 });
  }),
  http.patch("*/api/v1/users/:id", async ({ params, request }) => {
    const id = String(params.id);
    if (!ACCESS_USERS.some((user) => user.id === id)) return new HttpResponse(null, { status: 404 });
    const { roles, team, status } = (await request.json()) as Partial<SiteUser>;
    userChanges.set(id, { ...userChanges.get(id), ...(roles && { roles }), ...(team !== undefined && { team }), ...(status && { status }) });
    return HttpResponse.json(currentUsers().find((user) => user.id === id));
  }),
  http.get("*/api/v1/invitations", () => HttpResponse.json({ data: INVITATIONS })),
  http.post("*/api/v1/invitations", async ({ request }) => {
    const { email, roles } = (await request.json()) as Pick<Invitation, "email" | "roles">;
    const sentAt = now();
    const invitation: Invitation = { id: nextId("inv"), email, roles, invitedBy: "usr_ana", sentAt: sentAt.toISOString(), expiresAt: new Date(sentAt.getTime() + 7 * 864e5).toISOString() };
    return HttpResponse.json(invitation, { status: 201 });
  }),
  http.get("*/api/v1/roles", () => HttpResponse.json({ data: ACCESS_ROLES })),
  http.post("*/api/v1/roles", async ({ request }) => {
    const { name, copyFrom } = (await request.json()) as { name: AccessRole["name"]; copyFrom?: string };
    const source = copyFrom ? roleById(copyFrom) : undefined;
    const role: AccessRole = { id: nextId("role"), name, description: source?.description ?? { es: "", en: "" }, external: source?.external ?? false, grants: structuredClone(source?.grants ?? []), fieldGroups: [...(source?.fieldGroups ?? [])] };
    return HttpResponse.json(role, { status: 201 });
  }),
  http.put("*/api/v1/roles/:id", async ({ request }) => HttpResponse.json(await request.json())),
  http.get("*/api/v1/resources", () => HttpResponse.json({ data: RESOURCES })),
  http.get("*/api/v1/teams", () => HttpResponse.json({ data: TEAMS })),
  http.get("*/api/v1/record-groups", () => HttpResponse.json({ data: RECORD_GROUPS })),
  http.post("*/api/v1/record-groups", async ({ request }) => {
    const group = (await request.json()) as Omit<RecordGroup, "id">;
    return HttpResponse.json({ id: nextId("rg"), ...group }, { status: 201 });
  }),
  http.get("*/api/v1/audit", ({ request }) => {
    const user = new URL(request.url).searchParams.get("user");
    return HttpResponse.json({ data: user ? AUDIT.filter((item) => item.actor === user || item.subject === user) : AUDIT });
  }),
  http.post("*/api/v1/view-as", async ({ request }) => {
    const { userId, reason } = (await request.json()) as { userId: string; reason: string };
    if (!reason?.trim() || !ACCESS_USERS.some((user) => user.id === userId)) return new HttpResponse(null, { status: 422 });
    const startedAt = now();
    const session: ViewAsSession = { userId, reason, startedAt: startedAt.toISOString(), expiresAt: new Date(startedAt.getTime() + 30 * 60 * 1000).toISOString(), readOnly: true };
    return HttpResponse.json(session, { status: 201 });
  }),
  http.get("*/api/v1/apps/quotiva/clients", ({ request }) => {
    const viewAs = request.headers.get("x-view-as");
    const users = currentUsers();
    const user = users.find((candidate) => candidate.id === viewAs);
    if (!viewAs) return HttpResponse.json({ data: CLIENTS });
    if (!user) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ data: visibleClients(user, user.roles.map(roleById), CLIENTS, RECORD_GROUPS, users) });
  }),
];
