import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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
    aclNote: "I use the same data you see", newChat: "New chat", history: "History", modeSwitch: "Switch mode", toLead: "Lead with the agent", toSide: "Agent to the side", greeting: (name) => `Hi ${name}`,
    capabilities: "I can help.", agentLabel: "AGENT", jumpToLatest: "Jump to latest", attach: "Attach", dictate: "Dictate", model: "Model", contextLabel: "Context", hint: "⌘L to toggle",
  },
  canvas: { title: "Preview", count: (n) => `${n} changes`, list: "Proposed changes", removed: "removed", added: "added", approve: "Approve", discard: "Discard" },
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

  it("starts closed with the floating pill", () => {
    const { container } = render(shell(all));
    expect(container.firstElementChild?.getAttribute("data-agent-mode")).toBe("closed");
    expect(screen.getByTitle("Open agent").getAttribute("aria-keyshortcuts")).toBe("Meta+L Control+L");
    expect(screen.queryByRole("complementary", { name: "Agent" })).toBeNull();
  });

  it("toggles the agent from the top bar into side mode", () => {
    const { container } = render(shell(all));
    const agent = screen.getByRole("button", { name: "Copilot" });
    expect(agent.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(agent);
    expect(agent.getAttribute("aria-pressed")).toBe("true");
    expect(container.firstElementChild?.getAttribute("data-agent-mode")).toBe("side");
    expect(screen.getByRole("complementary", { name: "Agent" })).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Preview" })).toBeNull();
    fireEvent.click(agent);
    expect(agent.getAttribute("aria-pressed")).toBe("false");
  });

  it("switches side to lead with the canvas, back, and closes", () => {
    const { container } = render(shell(all, { defaultAgentMode: "side" }));
    const mode = () => container.firstElementChild?.getAttribute("data-agent-mode");
    fireEvent.click(screen.getByRole("button", { name: "Lead with the agent" }));
    expect(mode()).toBe("lead");
    expect(within(screen.getByRole("region", { name: "Preview" })).getByText("Content")).toBeTruthy();
    expect(screen.getByRole("complementary", { name: "Agent" })).toBeTruthy();
    expect(screen.getAllByRole("main")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Agent to the side" }));
    expect(mode()).toBe("side");
    expect(screen.queryByRole("region", { name: "Preview" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Close agent" }));
    expect(mode()).toBe("closed");
  });

  it("toggles with Cmd+L and Ctrl+L, returning to the last open mode", () => {
    const { container } = render(shell(all, { defaultAgentMode: "lead" }));
    const mode = () => container.firstElementChild?.getAttribute("data-agent-mode");
    const press = (init: KeyboardEventInit) => {
      const event = new KeyboardEvent("keydown", { key: "l", bubbles: true, cancelable: true, ...init });
      act(() => void document.dispatchEvent(event));
      return event;
    };
    expect(press({ metaKey: true }).defaultPrevented).toBe(true);
    expect(mode()).toBe("closed");
    press({ ctrlKey: true });
    expect(mode()).toBe("lead");
    press({});
    expect(mode()).toBe("lead");
  });

  it("keeps the composer draft when switching side to lead", () => {
    render(shell(all, { defaultAgentMode: "side" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Message" }), { target: { value: "Raise the amount" } });
    fireEvent.click(screen.getByRole("button", { name: "Lead with the agent" }));
    expect((screen.getByRole("textbox", { name: "Message" }) as HTMLTextAreaElement).value).toBe("Raise the amount");
  });

  it("previews canvas changes in lead mode and reports approve and discard", () => {
    const onApproveChanges = vi.fn();
    const onDiscardChanges = vi.fn();
    render(shell(all, { defaultAgentMode: "lead", canvasChanges: [{ id: "1", label: "Amount", before: "$4,000", after: "$4,800" }], onApproveChanges, onDiscardChanges }));
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(onApproveChanges).toHaveBeenCalledTimes(1);
    expect(onDiscardChanges).toHaveBeenCalledTimes(1);
  });

  it("shows the working status", () => {
    render(shell(all, { defaultAgentMode: "side", agentWorking: true }));
    expect(screen.getByRole("status").textContent).toContain("Working");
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
