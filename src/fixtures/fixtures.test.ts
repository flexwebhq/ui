// @vitest-environment node -- msw/node intercepts the Node fetch, not happy-dom's.
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { APPS, ROLES, appsFor, can, fixtureHandlers, sessionFor, setFixtureRole, visibleApps, type AppFixture } from ".";

describe("visibleApps", () => {
  const apps: AppFixture[] = [
    {
      id: "pages",
      icon: "file-text",
      name: { es: "Páginas", en: "Pages" },
      menu: [
        { id: "all", label: { es: "Todas", en: "All" }, path: "/pages", permission: "pages:read" },
        { id: "new", label: { es: "Nueva", en: "New" }, path: "/pages/new", permission: "pages:write" },
      ],
    },
    {
      id: "users",
      icon: "users",
      name: { es: "Usuarios", en: "Users" },
      menu: [{ id: "all", label: { es: "Todos", en: "All" }, path: "/users", permission: "users:read" }],
    },
  ];

  it("keeps only the menu entries the permission list grants", () => {
    const result = visibleApps(apps, ["pages:read"]);
    expect(result.map((app) => app.id)).toEqual(["pages"]);
    expect(result[0]?.menu.map((entry) => entry.id)).toEqual(["all"]);
  });

  it("drops an app with no granted entry, so it appears nowhere", () => {
    expect(visibleApps(apps, ["pages:read", "pages:write"]).map((app) => app.id)).toEqual(["pages"]);
    expect(visibleApps(apps, [])).toEqual([]);
  });

  it("checks one permission", () => {
    expect(can(["pages:read"], "pages:read")).toBe(true);
    expect(can(["pages:read"], "pages:write")).toBe(false);
  });
});

describe("role fixtures", () => {
  it("covers the five roles of the issue", () => {
    expect(ROLES).toEqual(["site-admin", "editor", "salesperson", "manager", "external-client"]);
  });

  it("grants only permissions that exist in the app catalog", () => {
    const known = new Set(APPS.flatMap((app) => app.menu.map((entry) => entry.permission)));
    for (const role of ROLES) {
      for (const permission of sessionFor(role).permissions) expect(known, `${role}: ${permission}`).toContain(permission);
    }
  });

  it("gives the site admin every app and the external client no admin app", () => {
    expect(appsFor("site-admin", "es").map((app) => app.id)).toEqual(APPS.map((app) => app.id));
    const external = appsFor("external-client", "en").map((app) => app.id);
    expect(external).not.toContain("users");
    expect(external.length).toBeGreaterThan(0);
  });

  it("resolves app names and menu labels in the requested language", () => {
    const [es] = appsFor("site-admin", "es");
    const [en] = appsFor("site-admin", "en");
    expect(es?.name).toBe(APPS[0]?.name.es);
    expect(en?.name).toBe(APPS[0]?.name.en);
    expect(en?.menu[0]?.label).toBe(APPS[0]?.menu[0]?.label.en);
  });
});

describe("MSW handlers", () => {
  const server = setupServer(...fixtureHandlers);
  beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
  afterEach(() => setFixtureRole("site-admin"));
  afterAll(() => server.close());

  it("serves the session of the selected role", async () => {
    setFixtureRole("editor");
    const session = await (await fetch("http://localhost/api/v1/session")).json();
    expect(session).toEqual(sessionFor("editor"));
  });

  it("serves the apps of the selected role in the Accept-Language language", async () => {
    setFixtureRole("salesperson");
    const response = await fetch("http://localhost/api/v1/apps", { headers: { "accept-language": "en" } });
    expect(await response.json()).toEqual({ data: appsFor("salesperson", "en") });
  });

  it("defaults to Spanish", async () => {
    const response = await fetch("http://localhost/api/v1/apps");
    expect(await response.json()).toEqual({ data: appsFor("site-admin", "es") });
  });
});
