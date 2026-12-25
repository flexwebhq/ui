import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TopBar, type TopBarCopy, type TopBarProps } from "./TopBar";

const copy: TopBarCopy = {
  context: "Context",
  environment: { production: "Production", staging: "Staging", development: "Development" },
  changesets: (n) => `${n} pending changes`,
  jobs: (n) => `${n} jobs`,
  agent: "Copilot",
  toLight: "Switch to light mode",
  toDark: "Switch to dark mode",
  notifications: (n) => (n ? `Notifications, ${n} unread` : "Notifications"),
  userMenu: "User menu",
  profile: "Profile",
  preferences: "Preferences",
  signOut: "Sign out",
};
const user = { name: "Ana Martínez", avatarUrl: null };
const bar = (extra: Partial<TopBarProps> = {}) => (
  <TopBar siteName="ICYP" environment="staging" pendingChanges={3} runningJobs={1} unreadNotifications={2} mode="light" agentOpen={false} copy={copy} {...extra} />
);

describe("TopBar", () => {
  it("shows site, environment, changesets and jobs as context chips", () => {
    render(bar());
    const group = screen.getByRole("group", { name: "Context" });
    expect(within(group).getByText("ICYP")).toBeTruthy();
    expect(within(group).getByText("Staging")).toBeTruthy();
    expect(within(group).getByRole("button", { name: "3 pending changes" })).toBeTruthy();
    expect(within(group).getByText("1 jobs")).toBeTruthy();
  });

  it("calls the global actions", () => {
    const onAgent = vi.fn();
    const onToggleMode = vi.fn();
    const onChangesets = vi.fn();
    render(bar({ onAgent, onToggleMode, onChangesets }));
    fireEvent.click(screen.getByRole("button", { name: "Copilot" }));
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    fireEvent.click(screen.getByRole("button", { name: "3 pending changes" }));
    expect(onAgent).toHaveBeenCalledOnce();
    expect(onToggleMode).toHaveBeenCalledOnce();
    expect(onChangesets).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Copilot" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("names the mode toggle after the mode it switches to and marks unread notifications", () => {
    const { rerender } = render(bar({ mode: "dark", agentOpen: true }));
    expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copilot" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Notifications, 2 unread" })).toBeTruthy();
    rerender(bar({ unreadNotifications: 0 }));
    expect(screen.getByRole("button", { name: "Notifications" })).toBeTruthy();
  });

  it("leaves the user menu out without a user", () => {
    render(bar());
    expect(screen.queryByRole("button", { name: /Ana Martínez/ })).toBeNull();
  });

  it("toggles the user menu with aria-expanded and closes it with Escape", () => {
    render(bar({ user, detail: "Site admin" }));
    const trigger = screen.getByRole("button", { name: /Ana Martínez/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-controls")).toBe(screen.getByRole("list", { name: "User menu" }).id);
    expect(screen.getByText("Sign out")).toBeTruthy();
    fireEvent.keyDown(screen.getByText("Sign out"), { key: "Escape" });
    expect(screen.queryByText("Sign out")).toBeNull();
  });
});
