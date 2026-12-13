// Brand variants in stories. The host (the runtime, here a story decorator) opts in to the brand layer with
// `data-brand` on <html> and the `--brand-accent*` inputs (src/styles/brand.css); components never read the brand.
import type { Decorator } from "@storybook/react-vite";
import { useEffect } from "react";
import type { Brand } from "@/fixtures";

const INPUTS = { tone: "--brand-accent", inkLight: "--brand-accent-ink-light", inkDark: "--brand-accent-ink-dark" } as const;

/** Applies a brand to <html> and returns the cleanup. A brand without an accent keeps the theme's. */
export function applyBrand(brand: Brand | null | undefined, root: HTMLElement = document.documentElement): () => void {
  const clear = () => {
    delete root.dataset.brand;
    for (const property of Object.values(INPUTS)) root.style.removeProperty(property);
  };
  clear();
  if (brand?.accent) {
    root.dataset.brand = brand.id;
    for (const [key, property] of Object.entries(INPUTS)) root.style.setProperty(property, brand.accent[key as keyof typeof INPUTS]);
  }
  return clear;
}

/** Story decorator: applies `args.brand` (page stories) or `parameters.brand` for as long as the story is shown. */
export const WithBrand: Decorator = (Story, context) => {
  const brand = (context.args.brand ?? context.parameters.brand) as Brand | undefined;
  useEffect(() => applyBrand(brand), [brand]);
  return <Story />;
};
