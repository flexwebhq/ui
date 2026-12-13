import type { Localized } from "./types";

/** Inputs of the brand layer (src/styles/brand.css). The brand owner supplies AA-safe ink colors for each mode. */
export type BrandAccent = { tone: string; inkLight: string; inkDark: string };

/** Public branding of a site, shown before sign-in (`GET /api/v1/site/brand`, no session needed). */
export type Brand = {
  id: string;
  name: string;
  /** One or two letters for the logo tile when there is no logo image. */
  initials: string;
  logoUrl: string | null;
  tagline: Localized;
  /** `null` keeps the active theme's accent. */
  accent: BrandAccent | null;
};

/** The default Flexweb brand and ICYP, the first client site. */
export const BRANDS = {
  flexweb: {
    id: "flexweb",
    name: "Flexweb",
    initials: "F",
    logoUrl: null,
    tagline: { es: "Tu sitio y tu equipo en un solo lugar", en: "Your site and your team in one place" },
    accent: null,
  },
  icyp: {
    id: "icyp",
    name: "ICYP",
    initials: "IC",
    logoUrl: null,
    tagline: { es: "Imagen corporativa y publicitaria", en: "Corporate image and advertising" },
    accent: { tone: "oklch(64% 0.21 15)", inkLight: "oklch(50% 0.2 15)", inkDark: "oklch(76% 0.13 15)" },
  },
} satisfies Record<string, Brand>;

export type BrandId = keyof typeof BRANDS;
