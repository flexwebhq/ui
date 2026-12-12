// Reads the theme registry (src/styles/themes/themes.json) and the color tokens of every theme file, and computes
// WCAG 2 contrast ratios. Pure functions, no dependencies: used by scripts/contrast.test.mjs.

import { readFileSync } from "node:fs";

export const STYLES = new URL("../../src/styles/", import.meta.url);
export const BRAND_CSS = new URL("brand.css", STYLES);

/** The theme registry: `{ id, family, variant, scheme, file }` per theme. */
export function registry() {
  return JSON.parse(readFileSync(new URL("themes/themes.json", STYLES), "utf8"));
}

const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** The declarations (`--name: value`) of the first rule whose selector contains `selector`. */
export function block(css, selector) {
  const clean = withoutComments(css);
  const start = clean.indexOf(selector);
  if (start === -1) throw new Error(`selector not found: ${selector}`);
  const open = clean.indexOf("{", start);
  const close = clean.indexOf("}", open);
  const tokens = {};
  for (const [, name, value] of clean.slice(open + 1, close).matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) tokens[name] = value.trim();
  return tokens;
}

/** A theme declares its accent as `--theme-accent*`; the semantic names are `accent` and `accent-ink`. */
function semantic(tokens) {
  const renamed = {};
  for (const [name, value] of Object.entries(tokens)) renamed[name.replace(/^theme-(accent)/, "$1")] = value;
  return renamed;
}

/** The semantic color tokens of a registry entry: its `[data-theme="<id>"]` block in its file. */
export function themeTokens(entry) {
  const css = readFileSync(new URL(`themes/${entry.file}`, STYLES), "utf8");
  return semantic(block(css, `[data-theme="${entry.id}"]`));
}

/** The dark tokens a theme file declares for hosts that set no `data-theme` (prefers-color-scheme). */
export function darkMediaTokens(entry) {
  const css = readFileSync(new URL(`themes/${entry.file}`, STYLES), "utf8");
  return semantic(block(css, ":root:not([data-theme])"));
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
