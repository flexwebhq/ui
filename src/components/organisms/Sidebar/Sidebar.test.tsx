import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { appsFor } from "@/fixtures";
import { Sidebar } from "./Sidebar";

const copy = { label: "Menu", loading: "Loading menu", emptyTitle: "Nothing here", emptyDescription: "No entries.", noPermissionTitle: "No access", noPermissionDescription: "Ask an admin." };
const crm = appsFor("site-admin", "en").find((app) => app.id === "crm")!;

describe("Sidebar", () => {
  it("shows the app name and its entries as links", () => {
    render(<Sidebar app={crm} activeEntryId="deals" copy={copy} />);
    expect(screen.getByRole("heading", { name: "CRM" })).toBeTruthy();
    expect(screen.getAllByRole("link")).toHaveLength(crm.menu.length);
    expect(screen.getByRole("link", { name: "Deals" }).getAttribute("href")).toBe("/crm/deals");
    expect(screen.getByRole("link", { name: "Deals" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Contacts" }).getAttribute("aria-current")).toBeNull();
  });

  it("collapses to icon-only items", () => {
    render(<Sidebar app={crm} copy={copy} collapsed />);
    expect(screen.getByRole("link", { name: "Contacts" }).getAttribute("title")).toBe("Contacts");
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("renders a busy status while loading", () => {
    render(<Sidebar app={crm} copy={copy} loading />);
    expect(screen.getByRole("status").getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("Loading menu")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("renders the no-permission empty state without an app", () => {
    render(<Sidebar copy={copy} />);
    expect(screen.getByText("No access")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("renders the empty state for an app without entries", () => {
    render(<Sidebar app={{ ...crm, menu: [] }} copy={copy} />);
    expect(screen.getByText("Nothing here")).toBeTruthy();
  });
});
