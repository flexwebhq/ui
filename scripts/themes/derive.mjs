// Turns the semantic roles of an upstream palette (scripts/themes/sources.mjs) into the full token contract of a
// Flexweb palette. Backgrounds and the decorative accent keep the upstream values; the in-between steps (hover,
// field, the soft status backgrounds) are OKLab blends of upstream colors. Text tokens that miss WCAG AA against the
// backgrounds they are allowed on are moved in lightness only (hue kept) until they pass; each move is returned as a
// deviation so the registry documents it (issue #2: "adjust only the text tokens and document the deviation").

import { TEXT_PAIRS, contrast, mix, oklchToHex, toOklch } from "../lib/tokens.mjs";

// Same elevation as Flexweb in each mode (src/styles/themes/flexweb.css).
const ELEVATION = {
  light: { ring: "0 0 0 1px #0000000d", shadow: "0 18px 47px #00000008, 0 7.5px 19px #00000005, 0 4px 10.5px #00000005" },
  dark: { ring: "0 0 0 1px #ffffff2e", shadow: "0 18px 47px #00000040, 0 7.5px 19px #00000030, 0 4px 10.5px #00000030" },
};

const STEP = 0.004; // lightness step (OKLCH L, 0..1)
const MARGIN = 0.02; // stay a hair above the threshold so rounding never flips a pass

/** Moves `value` lighter (dark mode) or darker (light mode) until it meets `min` against every color in `against`. */
function meet(value, against, min, lighter) {
  const passes = (color) => against.every((background) => contrast(color, background) >= min + MARGIN);
  if (passes(value)) return value;
  let [l, c, h] = toOklch(value);
  for (let i = 0; i < 400; i++) {
    l = Math.min(1, Math.max(0, l + (lighter ? STEP : -STEP)));
    if (l === 0 || l === 1) c *= 0.9;
    const candidate = oklchToHex([l, c, h]);
    if (passes(candidate)) return candidate;
  }
  throw new Error(`cannot reach ${min}:1 for ${value}`);
}

/** The token set of one palette plus the text tokens that had to move away from upstream. */
export function derive(colors, mode) {
  const dark = mode === "dark";
  const { page, canvas, surface, inset, line, accent } = colors;
  const field = colors.field ?? mix(surface, colors.ink, 0.06);
  const tokens = {
    page,
    canvas,
    surface,
    inset,
    hover: mix(surface, colors.ink, 0.04),
    "hover-2": mix(surface, colors.ink, 0.09),
    field,
    line,
    "theme-accent": accent,
    "on-accent": dark ? page : "#ffffff",
    "accent-bg": mix(surface, accent, 0.16),
    "ok-bg": mix(surface, colors.ok, 0.16),
    "bad-bg": mix(surface, colors.bad, 0.16),
    "warn-bg": mix(surface, colors.warn, 0.16),
  };
  const named = (name) => tokens[name === "accent-ink" ? "theme-accent-ink" : name];

  // Text tokens, in dependency order: each is checked against every background TEXT_PAIRS allows it on.
  const text = [
    ["ink", colors.ink],
    ["ink-2", colors.ink2],
    ["ink-3", colors.ink3],
    ["accent-ink", accent],
    ["ok", colors.ok],
    ["bad", colors.bad],
    ["warn", colors.warn],
  ];
  const deviations = [];
  for (const [name, upstream] of text) {
    const backgrounds = [
      ...TEXT_PAIRS.filter(([fg]) => fg === name).map(([, bg]) => named(bg)),
      // `on-accent` is drawn on accent-ink and bad, so those two must also contrast with it.
      ...TEXT_PAIRS.filter(([fg, bg]) => fg === "on-accent" && bg === name).map(() => tokens["on-accent"]),
    ];
    const value = meet(upstream, backgrounds, 4.5, dark);
    tokens[name === "accent-ink" ? "theme-accent-ink" : name] = value;
    if (value !== upstream) deviations.push({ token: name, upstream, value });
  }
  return { tokens: { ...tokens, ...ELEVATION[mode] }, deviations };
}

/** Token order in the generated CSS (same order as flexweb.css). */
export const TOKEN_ORDER = [
  ["Backgrounds", ["page", "canvas", "surface", "inset", "hover", "hover-2", "field", "line"]],
  ["Text", ["ink", "ink-2", "ink-3"]],
  ["Accent", ["theme-accent", "theme-accent-ink", "on-accent", "accent-bg"]],
  ["Status", ["ok", "ok-bg", "bad", "bad-bg", "warn", "warn-bg"]],
  ["Elevation", ["ring", "shadow"]],
];
