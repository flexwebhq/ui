import { afterEach, describe, expect, it } from "vitest";
import { BRANDS } from "@/fixtures";
import { applyBrand } from "./brand";

const root = document.documentElement;

describe("applyBrand", () => {
  afterEach(() => applyBrand(null));

  it("opts in to the brand layer with the brand's accent inputs", () => {
    applyBrand(BRANDS.icyp);
    expect(root.dataset.brand).toBe("icyp");
    expect(root.style.getPropertyValue("--brand-accent-ink-light")).toBe(BRANDS.icyp.accent.inkLight);
    expect(root.style.getPropertyValue("--brand-accent-ink-dark")).toBe(BRANDS.icyp.accent.inkDark);
  });

  it("keeps the theme accent for a brand without one, and cleans up", () => {
    const cleanup = applyBrand(BRANDS.icyp);
    cleanup();
    expect(root.dataset.brand).toBeUndefined();
    expect(root.style.getPropertyValue("--brand-accent")).toBe("");
    applyBrand(BRANDS.flexweb);
    expect(root.dataset.brand).toBeUndefined();
  });
});
