// Reads the color tokens of src/styles/tokens.css and computes WCAG 2 contrast ratios.
// Pure functions, no dependencies: used by scripts/contrast.test.mjs.

import { readFileSync } from "node:fs";

export const TOKENS_CSS = new URL("../../src/styles/tokens.css", import.meta.url);

/** The declarations (`--name: value`) of the first rule whose selector starts with `selector`. */
export function block(css, selector) {
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`selector not found: ${selector}`);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  const body = css.slice(open + 1, close).replace(/\/\*[\s\S]*?\*\//g, "");
  const tokens = {};
  for (const [, name, value] of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) tokens[name] = value.trim();
  return tokens;
}

/** Light, dark (data attribute) and dark (prefers-color-scheme) token sets. */
export function themes(css = readFileSync(TOKENS_CSS, "utf8")) {
  return {
    light: block(css, ':root,\n:root[data-theme="light"]'),
    dark: block(css, ':root[data-theme="dark"]'),
    darkMedia: block(css, ':root:not([data-theme="light"])'),
  };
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
