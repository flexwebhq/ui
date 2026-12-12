// Reads the theme registry (src/styles/themes/themes.json) and the color tokens of every palette, and computes
// WCAG 2 contrast ratios. Pure functions, no dependencies: used by scripts/contrast.test.mjs.

import { readFileSync } from "node:fs";

export const STYLES = new URL("../../src/styles/", import.meta.url);
export const BRAND_CSS = new URL("brand.css", STYLES);

/**
 * The theme registry: one entry per theme family, `{ id, name, file, modes: { light: [palette], dark: [palette] } }`
 * with `palette = { id, name }`. The first palette of a mode is the family's default for it; any other one is a variant.
 */
export function registry() {
  return JSON.parse(readFileSync(new URL("themes/themes.json", STYLES), "utf8"));
}

export const MODES = ["light", "dark"];

/** Every palette of the registry: `{ family, mode, palette, isDefault, key }` (key = "family/mode/palette"). */
export function palettes(families = registry()) {
  return families.flatMap((family) =>
    MODES.flatMap((mode) =>
      (family.modes?.[mode] ?? []).map((palette, index) => ({
        family,
        mode,
        palette,
        isDefault: index === 0,
        key: `${family.id}/${mode}/${palette.id}`,
      })),
    ),
  );
}

/**
 * The selector of a palette's block: `data-theme` (family) + `data-mode` (light|dark) + `data-variant` (only for a
 * palette that is not the mode's default). The default light palette needs no `data-mode`, so it is also what a host
 * that sets only `data-theme` gets before the operating system's preference is applied.
 */
export function paletteSelector({ family, mode, palette, isDefault }) {
  const theme = `:root[data-theme="${family.id}"]`;
  if (isDefault) return mode === "light" ? theme : `${theme}[data-mode="dark"]`;
  return `${theme}[data-mode="${mode}"][data-variant="${palette.id}"]`;
}

const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** The declarations (`--name: value`) of the innermost rule whose selector list contains exactly `selector`. */
export function block(css, selector) {
  for (const [, selectors, body] of withoutComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(",").map((item) => item.trim()).includes(selector)) continue;
    const tokens = {};
    for (const [, name, value] of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) tokens[name] = value.trim();
    return tokens;
  }
  throw new Error(`selector not found: ${selector}`);
}

/** A theme declares its accent as `--theme-accent*`; the semantic names are `accent` and `accent-ink`. */
function semantic(tokens) {
  const renamed = {};
  for (const [name, value] of Object.entries(tokens)) renamed[name.replace(/^theme-(accent)/, "$1")] = value;
  return renamed;
}

const familyCss = (family) => readFileSync(new URL(`themes/${family.file}`, STYLES), "utf8");

/** The semantic color tokens of one palette (an item of `palettes()`). */
export function paletteTokens(item) {
  return semantic(block(familyCss(item.family), paletteSelector(item)));
}

/** The dark tokens a family declares for hosts that set `data-theme` but no `data-mode` (prefers-color-scheme). */
export function systemDarkTokens(family) {
  return semantic(block(familyCss(family), `:root[data-theme="${family.id}"]:not([data-mode])`));
}

/** Names of the custom properties declared anywhere in a stylesheet. */
export function declaredNames(css) {
  return [...new Set([...withoutComments(css).matchAll(/(--[\w-]+)\s*:/g)].map(([, name]) => name))];
}

/** `oklch(L% C H)` to linear-light sRGB, clamped to the gamut. */
export function oklchToLinearSrgb(value) {
  const match = /^oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(value);
  if (!match) throw new Error(`not an oklch() color: ${value}`);
  const l = Number(match[1]) / 100;
  const c = Number(match[2]);
  const h = (Number(match[3]) * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  return rgb.map((channel) => Math.min(1, Math.max(0, channel)));
}

/** WCAG relative luminance of an oklch() color. */
export function luminance(value) {
  // WCAG luminance uses 8-bit sRGB; round-trip through the gamma-encoded byte as browsers render it.
  const [r, g, b] = oklchToLinearSrgb(value).map((linear) => {
    const encoded = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
    const byte = Math.round(encoded * 255) / 255;
    return byte <= 0.04045 ? byte / 12.92 : ((byte + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio between two oklch() colors. */
export function contrast(foreground, background) {
  const [hi, lo] = [luminance(foreground), luminance(background)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
