import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { appsFor } from "@/fixtures";
import { appIcon } from "./appIcon";
import { Rail } from "./Rail";

const apps = appsFor("site-admin", "en");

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
});
