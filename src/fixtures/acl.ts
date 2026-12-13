// The approved ACL model, evaluated over the fixtures so the pages can explain it ("what you see here is what is
// applied"). Not enforcement: the runtimes implement it against the spec.
import { RESOURCES } from "./access-catalog";
import type { AccessRole, ActionId, Effect, QuotivaClient, RecordGroup, Resource, Scope, SiteUser } from "./access-types";

export type Reason = "granted" | "denied" | "not-granted" | "requires-rule" | "external-core";

export type Decision = {
  effect: "allow" | "deny" | "none";
  reason: Reason;
  /** Union of the allowed scopes (empty unless allowed). */
  scopes: Scope[];
  /** The roles that decided it. */
  sources: { role: string; effect: Effect; scope?: Scope }[];
};

const NAMED_ORDER = ["own", "team", "all"];
const sameScope = (a: Scope, b: Scope) => a.kind === b.kind && a.id === b.id;
const scopeRank = (scope: Scope) => (scope.kind === "named" ? NAMED_ORDER.indexOf(scope.id) : NAMED_ORDER.length);

/** Whether `user` may do `action` on `resource` with `roles`: closed by default, union of roles, explicit deny wins. */
export function explain(user: SiteUser, roles: readonly AccessRole[], resource: string, action: ActionId): Decision {
  const { core = false, requireRule = false } = RESOURCES.find((candidate) => candidate.id === resource) ?? {};
  const none = (reason: Reason): Decision => ({ effect: "none", reason, scopes: [], sources: [] });
  if (user.external && core) return none("external-core");
  const sources: Decision["sources"] = [];
  let unscoped = false;
  for (const role of roles) {
    for (const grant of role.grants) {
      const effect = grant.resource === resource ? grant.actions[action] : undefined;
      if (!effect) continue;
      if (effect === "allow" && !grant.scope && requireRule) unscoped = true;
      else sources.push({ role: role.id, effect, ...(grant.scope && { scope: grant.scope }) });
    }
  }
  const denies = sources.filter((source) => source.effect === "deny");
  if (denies.length > 0) return { effect: "deny", reason: "denied", scopes: [], sources: denies };
  if (sources.length === 0) return none(unscoped ? "requires-rule" : "not-granted");
  const scopes: Scope[] = [];
  for (const { scope } of sources) if (scope && !scopes.some((known) => sameScope(known, scope))) scopes.push(scope);
  return { effect: "allow", reason: "granted", scopes: scopes.sort((a, b) => scopeRank(a) - scopeRank(b)), sources };
}

export type EffectiveRow = { resource: Resource; actions: Record<ActionId, Decision> };

/** One row per resource with the decision of each of its actions: the "explain" of user detail and role preview. */
export function effectivePermissions(user: SiteUser, roles: readonly AccessRole[], resources: readonly Resource[]): EffectiveRow[] {
  return resources.map((resource) => ({
    resource,
    actions: Object.fromEntries(resource.actions.map((action) => [action, explain(user, roles, resource.id, action)])) as Record<ActionId, Decision>,
  }));
}

/** The sensitive field groups the roles grant together (in role order). */
export function grantedFieldGroups(roles: readonly AccessRole[]): string[] {
  return [...new Set(roles.flatMap((role) => role.fieldGroups))];
}

export type RoleIssue = { resource: string; code: "requires-rule" | "external-core" | "broad"; level: "error" | "warning" };

/** Problems of a role as edited: errors block saving, warnings flag broad roles. */
export function roleIssues(role: AccessRole, resources: readonly Resource[]): RoleIssue[] {
  const issues: RoleIssue[] = [];
  for (const grant of role.grants) {
    const resource = resources.find((candidate) => candidate.id === grant.resource);
    if (!resource || !Object.values(grant.actions).includes("allow")) continue;
    if (resource.requireRule && !grant.scope) issues.push({ resource: resource.id, code: "requires-rule", level: "error" });
    if (resource.core && role.external) issues.push({ resource: resource.id, code: "external-core", level: "error" });
    else if (resource.core || (resource.requireRule && grant.scope?.kind === "named" && grant.scope.id === "all"))
      issues.push({ resource: resource.id, code: "broad", level: "warning" });
  }
  return issues;
}

/** The Quotiva clients `user` sees with `roles`: own, the team's, all, or the members of a record group. */
export function visibleClients(
  user: SiteUser,
  roles: readonly AccessRole[],
  clients: readonly QuotivaClient[],
  groups: readonly RecordGroup[],
  users: readonly SiteUser[],
): QuotivaClient[] {
  const decision = explain(user, roles, "quotiva.clients", "view");
  if (decision.effect !== "allow") return [];
  const teamOf = (id: string) => users.find((member) => member.id === id)?.team ?? null;
  return clients.filter((client) =>
    decision.scopes.some((scope) => {
      if (scope.kind === "group") return groups.find((group) => group.id === scope.id)?.members.includes(client.id) ?? false;
      if (scope.id === "all") return true;
      if (scope.id === "team") return user.team !== null && teamOf(client.owner) === user.team;
      return client.owner === user.id;
    }),
  );
}
