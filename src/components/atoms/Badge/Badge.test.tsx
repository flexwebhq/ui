import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";

describe("Badge", () => {
  it("outline tone is an uppercase category", () => {
    render(<Badge tone="outline">Retail</Badge>);
    const badge = screen.getByText("Retail");
    expect(badge.className).toContain("uppercase");
    expect(badge.className).toContain("border");
  });

  it("dot adds a decorative leading dot, hidden from assistive tech", () => {
    const { container } = render(<Badge tone="ok" dot>Active</Badge>);
    const dot = container.querySelector("[data-slot=badge-dot]");
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("Active").textContent).toBe("Active");
  });

  it("no dot by default", () => {
    const { container } = render(<Badge>Draft</Badge>);
    expect(container.querySelector("[data-slot=badge-dot]")).toBeNull();
  });
});
