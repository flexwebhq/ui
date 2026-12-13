// Typed fixtures for stories. The wire types (Session, App, MenuEntry) mirror the future flexwebhq/spec schemas
// (users, roles and ACL, FLX-45); validating them against those JSON Schemas is a follow-up once spec #2/#3 merge.

export type Locale = "es" | "en";

/** Demo copy in both toolbar languages; the API resolves it with `Accept-Language`. */
export type Localized = Record<Locale, string>;

/** The five demo roles of the role toolbar. */
export type RoleId = "site-admin" | "editor" | "salesperson" | "manager" | "external-client";

/** `<app>:<action>`, for example `pages:write`. A user sees only what its permission list grants. */
export type Permission = `${string}:${"read" | "write" | "manage"}`;

/** Lucide icon name (kebab case); the rail maps it to a component. */
export type AppIcon = "globe" | "file-text" | "clipboard-list" | "contact" | "calculator" | "users" | "user-round" | "house";

export type User = {
  id: string;
  name: string;
  email: string;
  /** Avatar image URL; none in fixtures, so the chip shows initials. */
  avatarUrl: string | null;
};

export type Site = { id: string; name: string; environment: "production" | "staging" | "development" };

/** `GET /api/v1/session` */
export type Session = { user: User; role: RoleId; site: Site; permissions: Permission[] };

export type MenuEntry = { id: string; label: string; path: string; permission: Permission };

/** `GET /api/v1/apps` (items of `data`): the apps of the session, already filtered by the ACL. */
export type App = { id: string; name: string; icon: AppIcon; menu: MenuEntry[] };

/** Catalog source of an app: the same shape with bilingual copy. */
export type AppFixture = Omit<App, "name" | "menu"> & {
  name: Localized;
  menu: (Omit<MenuEntry, "label"> & { label: Localized })[];
};
