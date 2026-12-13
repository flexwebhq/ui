import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { appsFor, sessionFor } from "@/fixtures";
import type { App } from "@/fixtures";
import { WorkspaceShell, type WorkspaceShellCopy, type WorkspaceShellProps } from "./WorkspaceShell";

const copy: WorkspaceShellCopy = {
  rail: "Apps",
  tabs: "Tabs",
  menuLabel: (app) => (app ? `${app} menu` : "Menu"),
  openMenu: "Open menu",
  closeMenu: "Close menu",
  collapseMenu: "Collapse sidebar",
  expandMenu: "Expand sidebar",
  sidebar: { label: "Menu", loading: "Loading menu", emptyTitle: "Empty", noPermissionTitle: "No access" },
  topBar: { search: "Search", userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out" },
  bottomBar: {
    label: "Status",
    environment: { production: "Production", staging: "Staging", development: "Development" },
    pending: (n) => `${n} pending`,
    tasks: (n) => `${n} tasks`,
    agent: { idle: "Agent idle", working: "Agent working", offline: "Agent offline" },
  },
  agent: { title: "Agent", open: "Open agent", close: "Close agent", messages: "Messages", composer: "Message", send: "Send", working: "Working" },
};
const session = sessionFor("site-admin");
const all = appsFor("site-admin", "en");
const tabs = [
  { id: "t1", appId: "crm", label: "Deals", href: "/crm/deals" },
  { id: "t2", appId: "pages", label: "Home", href: "/pages" },
];
const shell = (apps: App[], extra: Partial<WorkspaceShellProps> = {}) => (
  <WorkspaceShell
    apps={apps}
    activeAppId="crm"
    activeEntryId="deals"
    tabs={tabs}
    activeTabId="t1"
    user={session.user}
    site={session.site}
    pendingChanges={2}
    runningTasks={1}
    agentState="closed"
    agentMessages={[]}
    copy={copy}
    {...extra}
  >
    <h1>Content</h1>
  </WorkspaceShell>
);

describe("WorkspaceShell", () => {
  it("renders rail, sidebar entries, tabs and a single main", () => {
    render(shell(all));
    expect(screen.getAllByRole("button", { name: "CRM" }).length).toBeGreaterThan(0);
    expect(within(screen.getByRole("navigation", { name: "CRM menu" })).getByRole("link", { name: "Deals" })).toBeTruthy();
    expect(within(screen.getByRole("navigation", { name: "Tabs" })).getAllByRole("link").length).toBe(2);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByText("Content")).toBeTruthy();
  });

  it("removing crm removes it from rail, sidebar and tabs", () => {
    render(shell(all.filter((app) => app.id !== "crm")));
    expect(screen.queryAllByRole("button", { name: "CRM" })).toHaveLength(0);
    expect(screen.queryByRole("navigation", { name: "CRM menu" })).toBeNull();
    expect(screen.getByText("No access")).toBeTruthy();
    const tabNav = screen.getByRole("navigation", { name: "Tabs" });
    expect(within(tabNav).queryByText("Deals")).toBeNull();
    expect(within(tabNav).getByText("Home")).toBeTruthy();
  });

  it("toggles the mobile drawer", () => {
    render(shell(all));
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    const open = screen.getByRole("button", { name: "Close menu" });
    expect(open.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(open.getAttribute("aria-controls")!)).toBeTruthy();
  });

  it("shows the banner slot and the sidebar skeleton while loading", () => {
    render(shell(all, { loading: true, banner: <p>Heads up</p> }));
    expect(screen.getByText("Heads up")).toBeTruthy();
    expect(screen.getByText("Loading menu")).toBeTruthy();
  });
});
