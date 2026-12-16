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
  railChrome: { workspace: "Workspace", settings: "Settings", organization: "Organization", help: "Help" },
  collapseMenu: "Collapse sidebar",
  expandMenu: "Expand sidebar",
  sidebar: { label: "Menu", loading: "Loading menu", emptyTitle: "Empty", noPermissionTitle: "No access" },
  topBar: {
    context: "Context",
    environment: { production: "Production", staging: "Staging", development: "Development" },
    changesets: (n) => `${n} pending`,
    jobs: (n) => `${n} jobs`,
    agent: "Copilot",
    toLight: "Light",
    toDark: "Dark",
    notifications: () => "Notifications",
    userMenu: "User menu",
    profile: "Profile",
    preferences: "Preferences",
    signOut: "Sign out",
  },
  agent: {
    title: "Agent", open: "Open agent", shortcut: "⌘L", close: "Close agent", messages: "Messages", composer: "Message", send: "Send", working: "Working",
    aclNote: "I use the same data you see", newChat: "New chat", history: "History", modeSwitch: "Switch mode", greeting: (name) => `Hi ${name}`,
    capabilities: "I can help.", agentLabel: "AGENT", jumpToLatest: "Jump to latest", attach: "Attach", dictate: "Dictate", model: "Model", contextLabel: "Context", hint: "⌘L to toggle",
  },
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
    runningJobs={1}
    unreadNotifications={0}
    mode="light"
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

  it("puts environment, changesets and jobs in the top bar, with no status region", () => {
    render(shell(all));
    const chips = screen.getByRole("group", { name: "Context" });
    expect(within(chips).getByText("Staging")).toBeTruthy();
    expect(within(chips).getByRole("button", { name: "2 pending" })).toBeTruthy();
    expect(within(chips).getByText("1 jobs")).toBeTruthy();
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("toggles the agent from the top bar", () => {
    render(shell(all));
    const agent = screen.getByRole("button", { name: "Copilot" });
    expect(agent.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(agent);
    expect(agent.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("complementary", { name: "Agent" })).toBeTruthy();
  });

  it("puts logo, collapse, workspace links and the avatar menu in the rail", () => {
    render(shell(all));
    expect(screen.getByRole("img", { name: "Flexweb" })).toBeTruthy();
    const collapse = screen.getByRole("button", { name: "Collapse sidebar" });
    fireEvent.click(collapse);
    expect(screen.getByRole("button", { name: "Expand sidebar" }).getAttribute("aria-expanded")).toBe("false");
    expect(within(screen.getByRole("navigation", { name: "Workspace" })).getAllByRole("link")).toHaveLength(3);
    // One avatar menu in the rail (desktop) and one in the top bar (mobile); CSS shows only one.
    expect(screen.getAllByRole("button", { name: new RegExp(session.user.name) })).toHaveLength(2);
  });

  it("shows the banner slot and the sidebar skeleton while loading", () => {
    render(shell(all, { loading: true, banner: <p>Heads up</p> }));
    expect(screen.getByText("Heads up")).toBeTruthy();
    expect(screen.getByText("Loading menu")).toBeTruthy();
  });
});
