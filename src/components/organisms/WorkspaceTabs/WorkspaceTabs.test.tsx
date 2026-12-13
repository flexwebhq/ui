import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { appsFor } from "@/fixtures";
import { WorkspaceTabs, visibleTabs, type WorkspaceTab } from "./WorkspaceTabs";

const tabs: WorkspaceTab[] = [
  { id: "t1", appId: "pages", label: "Home page", dirty: true },
  { id: "t2", appId: "users", label: "Roles" },
  { id: "t3", appId: "crm", label: "Deals", href: "/crm/deals" },
];
const apps = appsFor("site-admin", "en");
const props = { label: "Open tabs", closeLabel: "Close tab", dirtyLabel: "Unsaved changes" };

describe("visibleTabs", () => {
  it("drops tabs whose app is not visible", () => {
    const external = appsFor("external-client", "en");
    expect(visibleTabs(tabs, external).every((tab) => external.some((app) => app.id === tab.appId))).toBe(true);
    expect(visibleTabs(tabs, [])).toEqual([]);
  });
});

describe("WorkspaceTabs", () => {
  it("renders a labelled nav with a tab per visible app and the active one current", () => {
    render(<WorkspaceTabs {...props} tabs={tabs} apps={apps} activeTabId="t3" />);
    expect(screen.getByRole("navigation", { name: "Open tabs" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Deals" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByText("Unsaved changes")).toBeTruthy();
  });

  it("does not render tabs of an app removed from the permission list", () => {
    render(<WorkspaceTabs {...props} tabs={tabs} apps={apps.filter((app) => app.id !== "users")} />);
    expect(screen.queryByText("Roles")).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("calls onClose with the tab id", () => {
    const onClose = vi.fn();
    render(<WorkspaceTabs {...props} tabs={tabs} apps={apps} onClose={onClose} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Close tab" })[1]!);
    expect(onClose).toHaveBeenCalledWith("t2");
  });

  it("scrolls horizontally", () => {
    render(<WorkspaceTabs {...props} tabs={tabs} apps={apps} />);
    expect(screen.getByRole("list").className).toContain("overflow-x-auto");
  });
});
