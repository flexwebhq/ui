import { render, screen } from "@testing-library/react";
import { Home } from "lucide-react";
import { describe, expect, it } from "vitest";
import { MenuItem } from "./MenuItem";

describe("MenuItem", () => {
  it("renders a link with href and a button without", () => {
    const { rerender } = render(<MenuItem label="Pages" href="/pages" />);
    expect(screen.getByRole("link", { name: "Pages" }).getAttribute("href")).toBe("/pages");
    rerender(<MenuItem label="Pages" />);
    expect(screen.getByRole("button", { name: "Pages" }).getAttribute("type")).toBe("button");
  });

  it("marks the active item with aria-current and the accent style", () => {
    render(<MenuItem label="Pages" href="/p" active />);
    const link = screen.getByRole("link");
    expect(link.getAttribute("aria-current")).toBe("page");
    expect(link.className).toContain("bg-accent-bg");
    expect(link.className).toContain("text-accent-ink");
  });

  it("does not set aria-current when inactive", () => {
    render(<MenuItem label="Pages" href="/p" />);
    expect(screen.getByRole("link").getAttribute("aria-current")).toBeNull();
  });

  it("shows a badge", () => {
    render(<MenuItem label="Inbox" icon={Home} badge="3" />);
    expect(screen.getByText("3")).toBeTruthy();
  });

  it("collapses to the icon with a hidden label and a title", () => {
    render(<MenuItem label="Pages" icon={Home} collapsed href="/p" />);
    const link = screen.getByRole("link", { name: "Pages" });
    expect(link.getAttribute("title")).toBe("Pages");
    expect(screen.getByText("Pages").className).toContain("sr-only");
  });
});
