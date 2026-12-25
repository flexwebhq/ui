import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandHeader } from "./BrandHeader";

describe("BrandHeader", () => {
  it("shows the name, the tagline and decorative initials without a logo", () => {
    const { container } = render(<BrandHeader name="ICYP" initials="IC" tagline="Imagen corporativa" />);
    expect(screen.getByText("ICYP")).toBeTruthy();
    expect(screen.getByText("Imagen corporativa")).toBeTruthy();
    expect(container.querySelector("[aria-hidden]")?.textContent).toBe("IC");
  });

  it("shows the logo as a decorative image next to the name", () => {
    const { container } = render(<BrandHeader name="ICYP" initials="IC" logoUrl="/logo.svg" />);
    const image = container.querySelector("img");
    expect(image?.getAttribute("src")).toBe("/logo.svg");
    expect(image?.getAttribute("alt")).toBe("");
  });
});
