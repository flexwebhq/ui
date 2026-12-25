// Typed fixtures of F3 "Users, roles and permissions" (issue #10). They mirror the future flexwebhq/spec schemas of the
// ACL model (FLX-45); validating them against those JSON Schemas is a follow-up once spec #2-#5 land. Names and
// descriptions carry both demo languages; the pages pick one with `localize`.
import type { Localized } from "./types";

/** The actions of a matrix row (`ver`, `crear`, …); `view_as` is the app-specific action of core users. */
export type ActionId = "view" | "create" | "edit" | "delete" | "export" | "approve" | "view_as";

/** The named scopes an app offers. */
export type NamedScopeId = "own" | "team" | "all";

/** A matrix row's scope: a named scope of the app or an admin-defined record group of the same resource. */
export type Scope = { kind: "named"; id: NamedScopeId } | { kind: "group"; id: string };

export type Effect = "allow" | "deny";

/** A sensitive field group: one checkbox in the role; without it the fields disappear from API, UI and agent. */
export type FieldGroup = { id: string; name: Localized; fields: Localized };

/** A resource of an app: one row of the permission matrix. */
export type Resource = {
  /** `<app>.<resource>`, for example `quotiva.clients`. */
  id: string;
  app: Localized;
  name: Localized;
  actions: ActionId[];
  /** Named scopes offered in the row's dropdown; empty when the resource has no records to scope. */
  scopes: NamedScopeId[];
  /** `require_rule`: cannot be granted without a scope. */
  requireRule?: boolean;
  /** Actions with `risk: high`: granting them asks for confirmation. */
  highRisk?: ActionId[];
  /** Core resources (`usuarios.*`, `roles.*`, `auditoria.*`) are never granted to external users. */
  core?: boolean;
  fieldGroups?: FieldGroup[];
};

/** One row of a role: allow or deny per action, and the scope of the allowed ones. */
export type Grant = { resource: string; actions: Partial<Record<ActionId, Effect>>; scope?: Scope };

/** A flat role of one site. A user may hold several (union); a role can be created by copying another. */
export type AccessRole = {
  id: string;
  name: Localized;
  description: Localized;
  /** External roles (clients, suppliers) can never hold core permissions. */
  external: boolean;
  grants: Grant[];
  /** Granted sensitive field group ids. */
  fieldGroups: string[];
  /** Built-in roles cannot be deleted. */
  system?: boolean;
};

export type Team = { id: string; name: Localized };

export type LoginMethod = "password" | "google" | "phone";

/** A person of the site. People are independent per site; a phone may be shared between accounts. */
export type SiteUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: "active" | "suspended";
  external: boolean;
  roles: string[];
  team: string | null;
  logins: LoginMethod[];
  /** 2FA is optional. */
  twoFactor: boolean;
  lastSeenAt: string | null;
};

export type Invitation = { id: string; email: string; roles: string[]; invitedBy: string; sentAt: string; expiresAt: string };

/** A record group: records of one resource of one app, with manual membership in v1 (no free-form conditions). */
export type RecordGroup = { id: string; name: Localized; resource: string; members: string[] };

/** A Quotiva client, the records "View as" lists. */
export type QuotivaClient = { id: string; name: string; city: string; owner: string };

/** Retention: ACL and support 2 years, actions 1 year, denials and conversations 90 days. */
export type AuditCategory = "acl" | "support" | "action" | "denial";

export type AuditEntry = {
  id: string;
  at: string;
  /** The user who acted. */
  actor: string;
  /** The user the entry is about, if any (each user sees their own entries). */
  subject: string | null;
  category: AuditCategory;
  /** Machine code, for example `role.updated`. */
  action: string;
  summary: Localized;
  reason?: Localized;
  changes?: { field: Localized; before: string; after: string }[];
};

/** `POST /api/v1/view-as`: a read-only session of at most 30 minutes. */
export type ViewAsSession = { userId: string; reason: string; startedAt: string; expiresAt: string; readOnly: true };
