import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { appsFor } from "@/fixtures";
import { appIcon } from "./appIcon";
import { Rail, groupApps, type RailCopy } from "./Rail";

const apps = appsFor("site-admin", "en");
const copy: RailCopy = {
  workspace: "Workspace", settings: "Settings", organization: "Organization", help: "Help", collapse: "Collapse sidebar", expand: "Expand sidebar",
  userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out",
};
const user = { name: "Ana Martínez", avatarUrl: null };

describe("Rail", () => {
  it("renders one button per app named after it, in a labelled nav", () => {
    render(<Rail apps={apps} label="Apps" />);
    expect(screen.getByRole("navigation", { name: "Apps" })).toBeTruthy();
    for (const app of apps) expect(screen.getByRole("button", { name: app.name })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(apps.length);
  });

  it("renders links with hrefFor and marks the active app", () => {
    render(<Rail apps={apps} label="Apps" activeAppId="pages" hrefFor={(app) => `/${app.id}`} />);
    const active = screen.getByRole("link", { name: "Pages" });
    expect(active.getAttribute("aria-current")).toBe("page");
    expect(active.getAttribute("href")).toBe("/pages");
    expect(screen.getByRole("link", { name: "Website" }).getAttribute("aria-current")).toBeNull();
  });

  it("never shows an app the role cannot see", () => {
    render(<Rail apps={appsFor("external-client", "en")} label="Apps" />);
    expect(screen.queryByRole("button", { name: "Users and permissions" })).toBeNull();
  });

  it("calls onSelect with the app id", () => {
    const onSelect = vi.fn();
    render(<Rail apps={apps} label="Apps" onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Pages" }));
    expect(onSelect).toHaveBeenCalledWith("pages");
  });

  it("shows a short visible label when horizontal, a tooltip when vertical", () => {
    const { rerender } = render(<Rail apps={apps} label="Apps" />);
    expect(screen.getByRole("button", { name: "Pages" }).getAttribute("title")).toBe("Pages");
    rerender(<Rail apps={apps} label="Apps" orientation="horizontal" />);
    expect(screen.getByText("Pages").className).toContain("text-xs");
  });

  it("maps every icon name to a component", () => {
    expect(appIcon("globe")).toBeTruthy();
    expect(appIcon("user-round")).toBeTruthy();
  });

  it("marks the active app with a grey background", () => {
    render(<Rail apps={apps} label="Apps" activeAppId="pages" />);
    expect(screen.getByRole("button", { name: "Pages" }).className).toContain("bg-field");
  });

  it("groups apps by spacing, ungrouped apps last, empty groups dropped", () => {
    const groups = [["website", "pages"], ["missing"], ["crm"]];
    expect(groupApps(apps, groups).map((group) => group.map((app) => app.id))).toEqual([
      ["website", "pages"],
      ["crm"],
      apps.map((app) => app.id).filter((id) => !["website", "pages", "crm"].includes(id)),
    ]);
    const { container } = render(<Rail apps={apps} label="Apps" groups={groups} />);
    expect(container.querySelectorAll("[data-group]")).toHaveLength(3);
  });

  it("with chrome: logo, collapse, workspace links and the avatar menu", () => {
    const onToggleCollapse = vi.fn();
    render(<Rail apps={apps} label="Apps" chrome={{ copy, logo: <span>Logo</span>, user, collapsed: false, onToggleCollapse, controls: "side" }} />);
    expect(screen.getByText("Logo")).toBeTruthy();
    const collapse = screen.getByRole("button", { name: "Collapse sidebar" });
    expect(collapse.getAttribute("aria-expanded")).toBe("true");
    expect(collapse.getAttribute("aria-controls")).toBe("side");
    fireEvent.click(collapse);
    expect(onToggleCollapse).toHaveBeenCalledOnce();
    const workspace = screen.getByRole("navigation", { name: "Workspace" });
    expect(workspace.querySelectorAll("a")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Settings" }).getAttribute("href")).toBe("/settings");
    expect(screen.getByRole("link", { name: "Organization" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Help" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ana Martínez" }));
    expect(screen.getByRole("list", { name: "User menu" })).toBeTruthy();
  });

  it("horizontal ignores the chrome", () => {
    render(<Rail apps={apps} label="Apps" orientation="horizontal" chrome={{ copy, logo: <span>Logo</span>, user }} />);
    expect(screen.queryByText("Logo")).toBeNull();
    expect(screen.queryByRole("navigation", { name: "Workspace" })).toBeNull();
  });
});
