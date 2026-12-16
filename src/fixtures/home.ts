// Typed fixtures of the home per role (F2, issue #9). Like the session fixtures, the wire types mirror the future
// flexwebhq/spec schemas; validating them against those JSON Schemas is a follow-up (flexwebhq/spec#5).
// Kept in its own file (not in index.ts) so sibling page issues add fixtures without touching shared files.
import { APPS } from "./apps";
import { can, sessionFor, visibleApps } from "./sessions";
import type { App, Locale, Localized, Permission, RoleId } from "./types";

export type HomeTone = "neutral" | "accent" | "ok" | "bad";

/** One number of a card, for example "Pending invitations: 2". */
export type HomeStat = { id: string; label: string; value: number; href?: string };

export type HomeItemKind = "invitation" | "change" | "app" | "page" | "client" | "quote" | "agent-task" | "task";

/** One row of a card or of the pending list. */
export type HomeItem = {
  id: string;
  kind: HomeItemKind;
  title: string;
  meta: string;
  status?: { label: string; tone: HomeTone };
  href?: string;
};

/** `GET /api/v1/home/cards` (items of `data`): the cards apps contribute, only for apps the session can see. */
export type HomeCardRef = { id: string; appId: string; title: string; href: string };

/** `GET /api/v1/home/cards/{id}`: the card's own data call. It may answer 403 while the app stays visible. */
export type HomeCardData = { stats: HomeStat[]; items: HomeItem[] };

/** `GET /api/v1/home/pending` (items of `data`): what the user has to do today, from the apps it can see. */
export type PendingEntry = HomeItem & { appId: string };

// Catalog sources: bilingual copy, the permission that shows the row, and `roles` for "own records" (a salesperson's
// quotes, the client's quotes). Rows without `roles` are visible to every role that has the permission.
type ItemFixture = Omit<HomeItem, "title" | "meta" | "status"> & {
  title: Localized;
  meta: Localized;
  status?: { label: Localized; tone: HomeTone };
  roles?: RoleId[];
};
type StatFixture = Omit<HomeStat, "label"> & { label: Localized; roles?: RoleId[] };
type CardFixture = { id: string; appId: string; permission: Permission; title: Localized; href: string; stats: StatFixture[]; items: ItemFixture[] };
type PendingFixture = ItemFixture & { appId: string; permission: Permission };

const l = (es: string, en: string): Localized => ({ es, en });
const st = (es: string, en: string, tone: HomeTone) => ({ label: l(es, en), tone });
const DRAFT = st("Borrador", "Draft", "neutral");
const IN_REVIEW = st("En revisión", "In review", "accent");
const SENT = st("Enviada", "Sent", "accent");
const ACCEPTED = st("Aceptada", "Accepted", "ok");
const ACTIVE = st("Activa", "Active", "ok");

export const HOME_CARDS: CardFixture[] = [
  {
    id: "users-invitations", appId: "users", permission: "users:manage", href: "/users",
    title: l("Usuarios e invitaciones", "Users and invitations"),
    stats: [
      { id: "active", label: l("Usuarios activos", "Active users"), value: 8, href: "/users" },
      { id: "invited", label: l("Invitaciones pendientes", "Pending invitations"), value: 2, href: "/users/invitations" },
    ],
    items: [
      { id: "inv-1", kind: "invitation", title: l("carla@example.com · Vendedora", "carla@example.com · Salesperson"), meta: l("Enviada ayer", "Sent yesterday"), status: st("Pendiente", "Pending", "accent") },
      { id: "inv-2", kind: "invitation", title: l("pablo@example.com · Editor", "pablo@example.com · Editor"), meta: l("Enviada hace 9 días", "Sent 9 days ago"), status: st("Vencida", "Expired", "bad") },
    ],
  },
  {
    id: "changes-review", appId: "pages", permission: "pages:read", href: "/changes",
    title: l("Cambios por revisar", "Changes to review"),
    stats: [],
    items: [
      { id: "chg-1", kind: "change", title: l("Inicio: nuevo encabezado", "Home: new hero"), meta: l("Bruno Díaz · hace 2 h", "Bruno Díaz · 2 h ago"), status: IN_REVIEW, href: "/changes/chg-1" },
      { id: "chg-2", kind: "change", title: l("Servicios: precios 2027", "Services: 2027 prices"), meta: l("Bruno Díaz · ayer", "Bruno Díaz · yesterday"), status: DRAFT, href: "/changes/chg-2" },
      { id: "chg-3", kind: "change", title: l("Menú principal: agrega Blog", "Main menu: add Blog"), meta: l("Agente · ayer", "Agent · yesterday"), status: IN_REVIEW, href: "/changes/chg-3" },
    ],
  },
  {
    id: "installed-apps", appId: "website", permission: "website:manage", href: "/apps",
    title: l("Apps instaladas", "Installed apps"),
    stats: [],
    items: (["pages", "forms", "crm", "quotes"] as const).map((id) => {
      const app = APPS.find((item) => item.id === id)!;
      return { id: `app-${id}`, kind: "app" as const, title: app.name, meta: l("Flexweb · v1.0", "Flexweb · v1.0"), status: ACTIVE };
    }),
  },
  {
    id: "pages-media", appId: "pages", permission: "pages:write", href: "/pages",
    title: l("Páginas y medios", "Pages and media"),
    stats: [
      { id: "published", label: l("Páginas publicadas", "Published pages"), value: 14, href: "/pages" },
      { id: "media", label: l("Archivos de medios", "Media files"), value: 86, href: "/media" },
    ],
    items: [
      { id: "pg-1", kind: "page", title: l("Servicios", "Services"), meta: l("Editada hace 1 h", "Edited 1 h ago"), status: DRAFT, href: "/pages/services" },
      { id: "pg-2", kind: "page", title: l("Contacto", "Contact"), meta: l("Publicada el lunes", "Published on Monday"), status: st("Publicada", "Published", "ok"), href: "/pages/contact" },
    ],
  },
  {
    id: "my-clients", appId: "crm", permission: "crm:read", href: "/crm/contacts",
    title: l("Mis clientes", "My clients"),
    stats: [],
    items: [
      { id: "cli-1", kind: "client", title: l("Ferretería Sur", "Ferretería Sur"), meta: l("2 cotizaciones abiertas", "2 open quotes"), href: "/crm/contacts/cli-1" },
      { id: "cli-2", kind: "client", title: l("Café Alameda", "Café Alameda"), meta: l("Último contacto: hoy", "Last contact: today"), href: "/crm/contacts/cli-2" },
      { id: "cli-3", kind: "client", title: l("Estudio Norte", "Estudio Norte"), meta: l("Último contacto: hace 1 semana", "Last contact: 1 week ago"), href: "/crm/contacts/cli-3" },
    ],
  },
  {
    id: "my-quotes", appId: "quotes", permission: "quotes:read", href: "/quotes",
    title: l("Mis cotizaciones", "My quotes"),
    stats: [
      { id: "open", label: l("Abiertas", "Open"), value: 2, href: "/quotes?status=open", roles: ["site-admin", "salesperson", "manager"] },
      { id: "awaiting", label: l("Esperan tu respuesta", "Awaiting your answer"), value: 1, href: "/quotes?status=sent", roles: ["external-client"] },
    ],
    items: [
      { id: "q-1042", kind: "quote", title: l("Q-1042 · Letreros de fachada", "Q-1042 · Storefront signs"), meta: l("Ferretería Sur · $ 1.240.000", "Ferretería Sur · $1,240,000"), status: SENT, href: "/quotes/q-1042" },
      { id: "q-1043", kind: "quote", title: l("Q-1043 · Uniformes", "Q-1043 · Uniforms"), meta: l("Café Alameda · $ 380.000", "Café Alameda · $380,000"), status: DRAFT, href: "/quotes/q-1043", roles: ["site-admin", "salesperson", "manager"] },
      { id: "q-1039", kind: "quote", title: l("Q-1039 · Tarjetas", "Q-1039 · Business cards"), meta: l("Ferretería Sur · $ 95.000", "Ferretería Sur · $95,000"), status: ACCEPTED, href: "/quotes/q-1039" },
    ],
  },
];

export const HOME_PENDING: PendingFixture[] = [
  { id: "agent-translate", appId: "pages", permission: "pages:write", kind: "agent-task", title: l("Traducir la página Servicios", "Translate the Services page"), meta: l("Agente · en curso", "Agent · running"), status: st("Trabajando", "Working", "ok") },
  { id: "review-hero", appId: "pages", permission: "pages:read", kind: "change", title: l("Revisar: Inicio, nuevo encabezado", "Review: Home, new hero"), meta: l("Antes de las 17:00", "Before 5 pm"), status: IN_REVIEW, href: "/changes/chg-1" },
  { id: "resend-invitation", appId: "users", permission: "users:manage", kind: "task", title: l("Reenviar la invitación vencida", "Resend the expired invitation"), meta: l("pablo@example.com", "pablo@example.com"), status: st("Hoy", "Today", "accent") },
  { id: "call-client", appId: "crm", permission: "crm:write", kind: "task", title: l("Llamar a Ferretería Sur por Q-1042", "Call Ferretería Sur about Q-1042"), meta: l("Seguimiento de la cotización", "Quote follow-up"), status: st("Hoy", "Today", "accent") },
  { id: "agent-summary", appId: "crm", permission: "crm:read", kind: "agent-task", title: l("Resumir los tratos de la semana", "Summarize this week's deals"), meta: l("Agente · en cola", "Agent · queued"), status: st("En cola", "Queued", "neutral") },
  { id: "answer-quote", appId: "quotes", permission: "quotes:read", kind: "task", title: l("Responder la cotización Q-1042", "Answer quote Q-1042"), meta: l("Vence el viernes", "Due Friday"), status: st("Pendiente", "Pending", "accent"), href: "/quotes/q-1042", roles: ["external-client"] },
];

/** `GET /api/v1/home/suggestions` (items of `data`): what the agent offers on the home, only from apps the session can see. */
export type HomeSuggestion = { id: string; appId: string; text: string };

type SuggestionFixture = { id: string; appId: string; permission: Permission; title: Localized; roles: RoleId[] };

// Three or four per role. The agent uses the user's permissions, so a suggestion of an app the role cannot see is never offered.
export const HOME_SUGGESTIONS: SuggestionFixture[] = [
  { id: "invite-user", appId: "users", permission: "users:manage", title: l("Invitá a una persona al equipo", "Invite someone to the team"), roles: ["site-admin"] },
  { id: "review-changes", appId: "pages", permission: "pages:read", title: l("¿Qué cambios esperan revisión?", "Which changes are waiting for review?"), roles: ["site-admin", "editor"] },
  { id: "installed-apps", appId: "website", permission: "website:manage", title: l("¿Qué apps hay instaladas?", "Which apps are installed?"), roles: ["site-admin"] },
  { id: "deals-week", appId: "crm", permission: "crm:read", title: l("Resumí los tratos de la semana", "Summarize this week's deals"), roles: ["site-admin", "salesperson", "manager"] },
  { id: "translate-page", appId: "pages", permission: "pages:write", title: l("Traducí la página Servicios al inglés", "Translate the Services page to Spanish"), roles: ["editor"] },
  { id: "publish-draft", appId: "pages", permission: "pages:write", title: l("Publicá el borrador de Servicios", "Publish the Services draft"), roles: ["editor"] },
  { id: "draft-quote", appId: "quotes", permission: "quotes:read", title: l("Armá una cotización para Café Alameda", "Draft a quote for Café Alameda"), roles: ["salesperson"] },
  { id: "team-pipeline", appId: "crm", permission: "crm:manage", title: l("¿Cómo viene el embudo del equipo?", "How is the team's pipeline doing?"), roles: ["manager"] },
  { id: "open-quotes", appId: "quotes", permission: "quotes:read", title: l("Listá las cotizaciones abiertas", "List the open quotes"), roles: ["manager"] },
  { id: "follow-up", appId: "crm", permission: "crm:write", title: l("¿A qué clientes no llamé esta semana?", "Which clients have I not called this week?"), roles: ["salesperson"] },
  { id: "quote-status", appId: "quotes", permission: "quotes:read", title: l("¿En qué estado está mi cotización Q-1042?", "What is the status of my quote Q-1042?"), roles: ["external-client"] },
  { id: "quote-compare", appId: "quotes", permission: "quotes:read", title: l("Compará mis dos últimas cotizaciones", "Compare my last two quotes"), roles: ["external-client"] },
  { id: "quote-question", appId: "quotes", permission: "quotes:read", title: l("Preguntá por los plazos de entrega", "Ask about delivery times"), roles: ["external-client"] },
];

/** The home's own entry in the rail and its sidebar menu: everyone has a home, so it needs no permission. */
export const HOME_APP: Record<Locale, App> = {
  es: { id: "home", icon: "house", name: "Inicio", menu: [{ id: "today", label: "Hoy", path: "/", permission: "home:read" }] },
  en: { id: "home", icon: "house", name: "Home", menu: [{ id: "today", label: "Today", path: "/", permission: "home:read" }] },
};

const forRole = (role: RoleId, row: { roles?: RoleId[] }) => !row.roles || row.roles.includes(role);
const shows = (role: RoleId, row: { appId: string; permission: Permission }) => {
  const { permissions } = sessionFor(role);
  return visibleApps(APPS, permissions).some((app) => app.id === row.appId) && can(permissions, row.permission);
};
const item = (row: ItemFixture, locale: Locale): HomeItem => ({
  id: row.id,
  kind: row.kind,
  href: row.href,
  title: row.title[locale],
  meta: row.meta[locale],
  status: row.status && { label: row.status.label[locale], tone: row.status.tone },
});

/** The cards of a role's home: only cards of visible apps whose permission the role has. An app it cannot see has no card. */
export function homeCardsFor(role: RoleId, locale: Locale, catalog: readonly CardFixture[] = HOME_CARDS): HomeCardRef[] {
  return catalog.filter((card) => shows(role, card)).map((card) => ({ id: card.id, appId: card.appId, title: card.title[locale], href: card.href }));
}

/** One card's data for a role, or undefined when the role cannot see that card (the API answers 404). */
export function homeCardDataFor(role: RoleId, id: string, locale: Locale): HomeCardData | undefined {
  const card = HOME_CARDS.find((entry) => entry.id === id);
  if (!card || !shows(role, card)) return undefined;
  return {
    stats: card.stats.filter((stat) => forRole(role, stat)).map((stat) => ({ id: stat.id, label: stat.label[locale], value: stat.value, href: stat.href })),
    items: card.items.filter((row) => forRole(role, row)).map((row) => item(row, locale)),
  };
}

/** What a role has to do today, only from apps it can see. */
export function homePendingFor(role: RoleId, locale: Locale): PendingEntry[] {
  return HOME_PENDING.filter((row) => shows(role, row) && forRole(role, row)).map((row) => ({ ...item(row, locale), appId: row.appId }));
}

/** What the agent suggests on a role's home, only from apps it can see. */
export function homeSuggestionsFor(role: RoleId, locale: Locale): HomeSuggestion[] {
  return HOME_SUGGESTIONS.filter((row) => shows(role, row) && forRole(role, row)).map((row) => ({ id: row.id, appId: row.appId, text: row.title[locale] }));
}
