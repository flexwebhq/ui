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

/** The semantic color tokens of one palette (an item of `palettes()`), from its family file or the given CSS. */
export function paletteTokens(item, css = familyCss(item.family)) {
  return semantic(block(css, paletteSelector(item)));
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
  return oklabToLinearSrgb(lchToLab([Number(match[1]) / 100, Number(match[2]), Number(match[3])]));
}

/** `#rgb` or `#rrggbb` to linear-light sRGB. */
export function hexToLinearSrgb(value) {
  const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(value);
  if (!match) throw new Error(`not a hex color: ${value}`);
  const hex = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join("") : match[1];
  return [0, 2, 4].map((at) => {
    const encoded = parseInt(hex.slice(at, at + 2), 16) / 255;
    return encoded <= 0.04045 ? encoded / 12.92 : ((encoded + 0.055) / 1.055) ** 2.4;
  });
}

/** Any color the token files use (`#hex` or `oklch()`) to linear-light sRGB. */
export const toLinearSrgb = (value) => (value.startsWith("#") ? hexToLinearSrgb(value) : oklchToLinearSrgb(value));

/** Linear-light sRGB to `#rrggbb` (clamped to the gamut). */
export function linearSrgbToHex(rgb) {
  return `#${rgb
    .map((linear) => {
      const clamped = Math.min(1, Math.max(0, linear));
      const encoded = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
      return Math.round(encoded * 255).toString(16).padStart(2, "0");
    })
    .join("")}`;
}

/** OKLCH `[L (0..1), C, H (deg)]` to OKLab `[L, a, b]`. */
export function lchToLab([l, c, h]) {
  const radians = (h * Math.PI) / 180;
  return [l, c * Math.cos(radians), c * Math.sin(radians)];
}

/** Linear-light sRGB to OKLCH `[L (0..1), C, H (deg)]`. */
export function linearSrgbToOklch([r, g, b]) {
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bb = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  return [l, Math.hypot(a, bb), ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}

/** OKLab `[L, a, b]` to linear-light sRGB, clamped to the gamut. */
export function oklabToLinearSrgb([l, a, b]) {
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

/** WCAG relative luminance of a `#hex` or `oklch()` color. */
export function luminance(value) {
  // WCAG luminance uses 8-bit sRGB; round-trip through the gamma-encoded byte as browsers render it.
  const [r, g, b] = toLinearSrgb(value).map((linear) => {
    const encoded = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
    const byte = Math.round(encoded * 255) / 255;
    return byte <= 0.04045 ? byte / 12.92 : ((byte + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio between two colors (`#hex` or `oklch()`). */
export function contrast(foreground, background) {
  const [hi, lo] = [luminance(foreground), luminance(background)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** `#hex` or `oklch()` to OKLCH `[L (0..1), C, H (deg)]`. */
export const toOklch = (value) => linearSrgbToOklch(toLinearSrgb(value));

/** OKLCH `[L, C, H]` to `#rrggbb`. */
export const oklchToHex = (lch) => linearSrgbToHex(oklabToLinearSrgb(lchToLab(lch)));

/** Blend two colors in OKLab: `t = 0` is `a`, `t = 1` is `b`. Returns `#rrggbb`. */
export function mix(a, b, t) {
  const [la, lb] = [toOklch(a), toOklch(b)].map(lchToLab);
  return linearSrgbToHex(oklabToLinearSrgb(la.map((value, index) => value + (lb[index] - value) * t)));
}

/** Every text color on every background it is allowed on (WCAG AA text, 4.5:1). */
export const TEXT_PAIRS = [
  ["ink", "page"],
  ["ink", "canvas"],
  ["ink", "surface"],
  ["ink", "inset"],
  ["ink", "field"],
  ["ink", "hover-2"],
  ["ink-2", "page"],
  ["ink-2", "canvas"],
  ["ink-2", "surface"],
  ["ink-2", "inset"],
  ["ink-2", "field"],
  ["ink-3", "page"],
  ["ink-3", "surface"],
  ["ink-3", "inset"],
  ["accent-ink", "page"],
  ["accent-ink", "canvas"],
  ["accent-ink", "surface"],
  ["accent-ink", "accent-bg"],
  ["on-accent", "accent-ink"],
  ["ok", "ok-bg"],
  ["bad", "bad-bg"],
  ["bad", "surface"],
  ["on-accent", "bad"],
  ["warn", "warn-bg"],
  ["warn", "surface"],
];

/** Non-text UI (WCAG AA non-text, 3:1): the focus outline (accent-ink) against the backgrounds it is drawn on. */
export const UI_PAIRS = [
  ["accent-ink", "page"],
  ["accent-ink", "surface"],
  ["accent-ink", "field"],
];
