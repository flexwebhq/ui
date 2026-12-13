// @vitest-environment node -- msw/node intercepts the Node fetch, not happy-dom's.
import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { APPS } from "./apps";
import { ACCESS_ROLES, ACCESS_USERS, CLIENTS, RESOURCES, RECORD_GROUPS, AUDIT, accessHandlers, roleById, userById, withAccessMenu } from "./access";
import { effectivePermissions, explain, grantedFieldGroups, roleIssues, visibleClients } from "./acl";
import type { AccessRole } from "./access-types";

const roles = (...ids: string[]) => ids.map((id) => roleById(id));
const user = (id: string) => userById(id);

describe("explain (union of roles, closed by default)", () => {
  it("is closed by default: no role grants it", () => {
    expect(explain(user("usr_fernando"), [], "quotiva.clients", "view")).toMatchObject({ effect: "none", reason: "not-granted", sources: [] });
  });

  it("allows with the role's scope and names the role", () => {
    const decision = explain(user("usr_carla"), roles("salesperson"), "quotiva.clients", "view");
    expect(decision).toMatchObject({ effect: "allow", reason: "granted", scopes: [{ kind: "named", id: "own" }] });
    expect(decision.sources.map((source) => source.role)).toEqual(["salesperson"]);
  });

  it("joins the scopes of several roles (union)", () => {
    const decision = explain(user("usr_diego"), roles("salesperson", "manager"), "quotiva.clients", "view");
    expect(decision.effect).toBe("allow");
    expect(decision.scopes).toEqual([{ kind: "named", id: "own" }, { kind: "named", id: "team" }]);
  });

  it("lets an explicit deny win over any allow", () => {
    const decision = explain(user("usr_gabriela"), roles("manager", "no-exports"), "quotiva.clients", "export");
    expect(decision).toMatchObject({ effect: "deny", reason: "denied", scopes: [] });
    expect(decision.sources.find((source) => source.effect === "deny")?.role).toBe("no-exports");
  });

  it("ignores a grant without scope on a require_rule resource", () => {
    const unscoped: AccessRole = { ...roleById("salesperson"), id: "unscoped", grants: [{ resource: "quotiva.clients", actions: { view: "allow" } }] };
    expect(explain(user("usr_carla"), [unscoped], "quotiva.clients", "view")).toMatchObject({ effect: "none", reason: "requires-rule" });
  });

  it("never gives core permissions to an external user", () => {
    expect(explain(user("usr_elena"), roles("site-admin"), "core.users", "view")).toMatchObject({ effect: "none", reason: "external-core" });
  });
});

describe("effective permissions and field groups", () => {
  it("lists one row per resource with a decision per action", () => {
    const rows = effectivePermissions(user("usr_carla"), roles("salesperson"), RESOURCES);
    expect(rows.map((row) => row.resource.id)).toEqual(RESOURCES.map((resource) => resource.id));
    const clients = rows.find((row) => row.resource.id === "quotiva.clients");
    expect(clients?.actions.view.effect).toBe("allow");
    expect(clients?.actions.delete.effect).toBe("none");
  });

  it("joins the sensitive field groups of the roles", () => {
    expect(grantedFieldGroups(roles("salesperson"))).toEqual(["personal-data"]);
    expect(grantedFieldGroups(roles("salesperson", "manager"))).toEqual(["personal-data", "cost-margin"]);
  });
});

describe("role issues", () => {
  it("flags a require_rule grant without scope as an error", () => {
    const role: AccessRole = { ...roleById("salesperson"), grants: [{ resource: "quotiva.clients", actions: { view: "allow" } }] };
    expect(roleIssues(role, RESOURCES)).toContainEqual({ resource: "quotiva.clients", code: "requires-rule", level: "error" });
  });

  it("flags core permissions in an external role as an error", () => {
    const role: AccessRole = { ...roleById("external-client"), grants: [{ resource: "core.audit", actions: { view: "allow" } }] };
    expect(roleIssues(role, RESOURCES)).toContainEqual({ resource: "core.audit", code: "external-core", level: "error" });
  });

  it("warns about broad roles: all records of a require_rule resource or core permissions", () => {
    expect(roleIssues(roleById("site-admin"), RESOURCES).some((issue) => issue.code === "broad" && issue.level === "warning")).toBe(true);
    expect(roleIssues(roleById("salesperson"), RESOURCES)).toEqual([]);
  });
});

describe("view as: Quotiva clients by scope", () => {
  const owners = (userId: string, roleIds: string[]) =>
    [...new Set(visibleClients(user(userId), roles(...roleIds), CLIENTS, RECORD_GROUPS, ACCESS_USERS).map((client) => client.owner))];

  it("shows the salesperson only their own clients", () => {
    expect(owners("usr_carla", ["salesperson"])).toEqual(["usr_carla"]);
  });

  it("shows the manager the clients of the team", () => {
    const team = ACCESS_USERS.filter((member) => member.team === "north").map((member) => member.id);
    const seen = owners("usr_diego", ["manager"]);
    expect(seen.length).toBeGreaterThan(1);
    for (const owner of seen) expect(team).toContain(owner);
  });

  it("shows nothing without a role", () => {
    expect(owners("usr_fernando", [])).toEqual([]);
  });
});

describe("fixtures", () => {
  it("assigns only roles that exist and keeps external users in external roles", () => {
    for (const member of ACCESS_USERS) {
      for (const id of member.roles) expect(ACCESS_ROLES.map((role) => role.id), member.id).toContain(id);
      if (member.external) for (const id of member.roles) expect(roleById(id).external, member.id).toBe(true);
    }
  });

  it("keeps every role free of errors", () => {
    for (const role of ACCESS_ROLES) expect(roleIssues(role, RESOURCES).filter((issue) => issue.level === "error"), role.id).toEqual([]);
  });

  it("puts each audit entry in a retention category with copy in both languages", () => {
    for (const entry of AUDIT) {
      expect(["acl", "support", "action", "denial"]).toContain(entry.category);
      expect(entry.summary.es && entry.summary.en).toBeTruthy();
    }
  });

  it("adds record groups and audit to the users app menu, keeping its permission", () => {
    const apps = [{ id: "users", icon: "users" as const, name: "Usuarios", menu: [{ id: "users", label: "Usuarios", path: "/users", permission: "users:manage" as const }] }];
    const menu = withAccessMenu(apps, "en")[0]?.menu ?? [];
    expect(menu.map((entry) => entry.id)).toEqual(["users", "roles", "groups", "audit"]);
    expect(menu.every((entry) => entry.permission === "users:manage")).toBe(true);
    expect(withAccessMenu([], "es")).toEqual([]);
    expect(APPS.find((app) => app.id === "users")?.menu.map((entry) => entry.id)).toEqual(["users", "roles"]);
  });
});

describe("access MSW handlers", () => {
  const server = setupServer(...accessHandlers);
  beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
  afterAll(() => server.close());
  const api = (path: string, init?: RequestInit) => fetch(`http://localhost/api/v1${path}`, init);
  const json = (body: unknown) => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

  it("lists users, roles, resources, record groups, invitations and audit", async () => {
    expect((await (await api("/users")).json()).data).toEqual(ACCESS_USERS);
    expect((await (await api("/roles")).json()).data).toEqual(ACCESS_ROLES);
    expect((await (await api("/resources")).json()).data).toEqual(RESOURCES);
    expect((await (await api("/record-groups")).json()).data).toEqual(RECORD_GROUPS);
    expect((await (await api("/invitations")).json()).data.length).toBeGreaterThan(0);
    expect((await (await api("/audit")).json()).data).toEqual(AUDIT);
  });

  it("filters the audit by user", async () => {
    const entries = (await (await api("/audit?user=usr_carla")).json()).data;
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) expect([entry.actor, entry.subject]).toContain("usr_carla");
  });

  it("creates an invitation with the given roles", async () => {
    const response = await api("/invitations", json({ email: "nora@example.com", roles: ["salesperson"] }));
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ email: "nora@example.com", roles: ["salesperson"] });
  });

  it("updates the roles of a user", async () => {
    const response = await api("/users/usr_fernando", { ...json({ roles: ["salesperson"] }), method: "PATCH" });
    expect(await response.json()).toEqual({ ...user("usr_fernando"), roles: ["salesperson"] });
  });

  it("copies a role", async () => {
    const response = await api("/roles", json({ name: { es: "Vendedor senior", en: "Senior salesperson" }, copyFrom: "salesperson" }));
    expect(response.status).toBe(201);
    const role = await response.json();
    expect(role.grants).toEqual(roleById("salesperson").grants);
    expect(role.name.en).toBe("Senior salesperson");
    expect(role.id).not.toBe("salesperson");
  });

  it("starts view as only with a reason, for 30 minutes at most", async () => {
    expect((await api("/view-as", json({ userId: "usr_carla", reason: " " }))).status).toBe(422);
    const session = await (await api("/view-as", json({ userId: "usr_carla", reason: "Ticket 42" }))).json();
    expect(Date.parse(session.expiresAt) - Date.parse(session.startedAt)).toBe(30 * 60 * 1000);
    expect(session.readOnly).toBe(true);
  });

  it("serves the Quotiva clients that the viewed user can see", async () => {
    const data = (await (await api("/apps/quotiva/clients", { headers: { "x-view-as": "usr_carla" } })).json()).data;
    expect(data.map((client: { owner: string }) => client.owner)).toEqual(data.map(() => "usr_carla"));
    expect((await (await api("/apps/quotiva/clients")).json()).data).toEqual(CLIENTS);
  });
});
