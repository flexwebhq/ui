// Upstream palettes of the theme families (issue #2). Each palette maps upstream colors onto the semantic roles that
// scripts/themes/derive.mjs turns into the token contract of src/styles/themes/flexweb.css. Colors are the upstream
// hex values; `mix(a, b, t)` (OKLab) only blends two upstream colors where the upstream palette has no matching step.
// Text roles that fail WCAG AA are adjusted by the generator, never here, and the deviation is recorded in themes.json.
//
// Roles: page, canvas, surface, inset (backgrounds), line (borders), ink, ink2, ink3 (text: primary, secondary,
// metadata), accent (brand tone), ok, bad, warn (status). Optional: field (form fields; default derived from surface).
//
// Regenerate after any change: `node scripts/build-themes.mjs` (the unit tests fail if the output is stale).

import { mix } from "../lib/tokens.mjs";

const palette = (id, name, colors, extra = {}) => ({ id, name, colors, ...extra });

/** Flexweb is hand-written (src/styles/themes/flexweb.css); the generator only lists it in the registry. */
export const FLEXWEB = {
  id: "flexweb",
  name: "Flexweb",
  file: "flexweb.css",
  license: "MIT",
  source: "https://github.com/flexwebhq/ui",
  modes: { light: [{ id: "light", name: "Light" }], dark: [{ id: "dark", name: "Dark" }] },
};

// Catppuccin: https://github.com/catppuccin/palette (base, mantle, crust, surface0-2, overlay0-2, subtext0-1, text).
const catppuccin = (c) => ({
  page: c.base,
  canvas: c.mantle,
  surface: c.dark ? mix(c.base, c.surface0, 0.4) : mix(c.base, "#ffffff", 0.6),
  inset: c.dark ? c.mantle : mix(c.base, c.mantle, 0.5),
  line: c.dark ? c.surface0 : c.surface0,
  ink: c.text,
  ink2: c.subtext1,
  ink3: c.overlay1,
  accent: c.mauve,
  ok: c.green,
  bad: c.red,
  warn: c.yellow,
});

// Nord: https://github.com/nordtheme/nord (nord0-3 Polar Night, nord4-6 Snow Storm, nord7-10 Frost, nord11-15 Aurora).
const NORD = {
  nord0: "#2e3440", nord1: "#3b4252", nord2: "#434c5e", nord3: "#4c566a", nord4: "#d8dee9", nord5: "#e5e9f0",
  nord6: "#eceff4", nord8: "#88c0d0", nord10: "#5e81ac", nord11: "#bf616a", nord12: "#d08770", nord13: "#ebcb8b",
  nord14: "#a3be8c",
};

// Tokyo Night: https://github.com/folke/tokyonight.nvim (Night, Storm, Moon, Day; Night and Storm originate in
// https://github.com/enkia/tokyo-night-vscode-theme, MIT).
const tokyo = (c) => ({
  page: c.bg,
  canvas: c.bg_dark,
  surface: mix(c.bg, c.bg_highlight, 0.5),
  inset: c.bg_dark,
  line: c.bg_highlight,
  ink: c.fg,
  ink2: c.fg_dark,
  ink3: c.comment,
  accent: c.blue,
  ok: c.green,
  bad: c.red,
  warn: c.yellow,
});

// Rosé Pine: https://github.com/rose-pine/palette (base, surface, overlay, muted, subtle, text, love, gold, pine, iris).
const rose = (c) => ({
  page: c.base,
  canvas: c.dark ? c.base : c.overlay,
  surface: c.surface,
  inset: c.dark ? c.highlightLow : c.highlightLow,
  line: c.highlightMed,
  ink: c.text,
  ink2: c.subtle,
  ink3: c.muted,
  accent: c.iris,
  ok: c.pine,
  bad: c.love,
  warn: c.gold,
});

// Gruvbox: https://github.com/morhetz/gruvbox (contrast hard / medium / soft = bg0_h / bg0 / bg0_s).
const GRUVBOX_DARK = { bg1: "#3c3836", bg2: "#504945", fg: "#ebdbb2", fg2: "#d5c4a1", fg4: "#a89984", blue: "#83a598", green: "#b8bb26", red: "#fb4934", yellow: "#fabd2f" };
const GRUVBOX_LIGHT = { bg1: "#ebdbb2", bg2: "#d5c4a1", fg: "#3c3836", fg2: "#504945", fg4: "#7c6f64", blue: "#076678", green: "#79740e", red: "#9d0006", yellow: "#b57614" };
const gruvbox = (bg0, c, dark) => ({
  page: bg0,
  canvas: mix(bg0, c.bg1, dark ? 0.3 : 0.5),
  surface: dark ? mix(bg0, c.bg1, 0.5) : mix(bg0, "#ffffff", 0.4),
  inset: mix(bg0, c.bg1, 0.25),
  line: dark ? c.bg2 : c.bg1,
  ink: c.fg,
  ink2: c.fg2,
  ink3: c.fg4,
  accent: c.blue,
  ok: c.green,
  bad: c.red,
  warn: c.yellow,
});

// Solarized: https://github.com/altercation/solarized (base03-base3 and the eight accents).
const SOLARIZED = {
  base03: "#002b36", base02: "#073642", base01: "#586e75", base00: "#657b83", base0: "#839496", base1: "#93a1a1",
  base2: "#eee8d5", base3: "#fdf6e3", yellow: "#b58900", red: "#dc322f", blue: "#268bd2", green: "#859900",
};

// Kanagawa: https://github.com/rebelot/kanagawa.nvim (Wave, Dragon, Lotus).
// Everforest: https://github.com/sainnhe/everforest (medium background).
// GitHub: https://github.com/primer/primitives (functional color tokens: canvas, fg, border, accent, success, danger, attention).
const github = (c) => ({
  page: c.canvas,
  canvas: c.subtle,
  surface: c.canvas,
  inset: c.inset,
  line: c.border,
  ink: c.fg,
  ink2: c.muted,
  ink3: c.muted,
  accent: c.accent,
  ok: c.success,
  bad: c.danger,
  warn: c.attention,
});

export const FAMILIES = [
  {
    id: "catppuccin",
    name: "Catppuccin",
    license: "MIT",
    source: "https://github.com/catppuccin/palette",
    modes: {
      light: [
        palette("latte", "Latte", catppuccin({ base: "#eff1f5", mantle: "#e6e9ef", surface0: "#ccd0da", overlay1: "#8c8fa1", subtext1: "#5c5f77", text: "#4c4f69", mauve: "#8839ef", green: "#40a02b", red: "#d20f39", yellow: "#df8e1d" })),
      ],
      dark: [
        palette("mocha", "Mocha", catppuccin({ dark: true, base: "#1e1e2e", mantle: "#181825", surface0: "#313244", overlay1: "#7f849c", subtext1: "#bac2de", text: "#cdd6f4", mauve: "#cba6f7", green: "#a6e3a1", red: "#f38ba8", yellow: "#f9e2af" })),
        palette("frappe", "Frappé", catppuccin({ dark: true, base: "#303446", mantle: "#292c3c", surface0: "#414559", overlay1: "#838ba7", subtext1: "#b5bfe2", text: "#c6d0f5", mauve: "#ca9ee6", green: "#a6d189", red: "#e78284", yellow: "#e5c890" })),
        palette("macchiato", "Macchiato", catppuccin({ dark: true, base: "#24273a", mantle: "#1e2030", surface0: "#363a4f", overlay1: "#8087a2", subtext1: "#b8c0e0", text: "#cad3f5", mauve: "#c6a0f6", green: "#a6da95", red: "#ed8796", yellow: "#eed49f" })),
      ],
    },
  },
  {
    id: "nord",
    name: "Nord",
    license: "MIT",
    source: "https://github.com/nordtheme/nord",
    modes: {
      light: [
        palette(
          "snow-storm",
          "Snow Storm (derived)",
          { page: NORD.nord6, canvas: NORD.nord5, surface: mix(NORD.nord6, "#ffffff", 0.6), inset: NORD.nord5, line: NORD.nord4, ink: NORD.nord0, ink2: NORD.nord2, ink3: NORD.nord3, accent: NORD.nord10, ok: NORD.nord14, bad: NORD.nord11, warn: NORD.nord12 },
          { derived: "Nord has no official light theme: Snow Storm (nord4-6) backgrounds with Polar Night (nord0-3) text and the Frost and Aurora accents darkened to AA." },
        ),
      ],
      dark: [
        palette("polar-night", "Polar Night", { page: NORD.nord0, canvas: mix(NORD.nord0, NORD.nord1, 0.5), surface: NORD.nord1, inset: mix(NORD.nord0, NORD.nord1, 0.3), line: NORD.nord2, ink: NORD.nord6, ink2: NORD.nord4, ink3: NORD.nord3, accent: NORD.nord8, ok: NORD.nord14, bad: NORD.nord11, warn: NORD.nord13 }),
      ],
    },
  },
  {
    id: "dracula",
    name: "Dracula",
    license: "MIT",
    source: "https://github.com/dracula/dracula-theme",
    modes: {
      light: [
        palette("alucard", "Alucard", { page: "#fffbeb", canvas: mix("#fffbeb", "#cfcfde", 0.3), surface: mix("#fffbeb", "#ffffff", 0.6), inset: mix("#fffbeb", "#cfcfde", 0.15), line: "#cfcfde", ink: "#1f1f1f", ink2: mix("#1f1f1f", "#6c664b", 0.5), ink3: "#6c664b", accent: "#644ac9", ok: "#14710a", bad: "#cb3a2a", warn: "#846e15" }),
      ],
      dark: [
        palette("dracula", "Dracula", { page: "#282a36", canvas: "#21222c", surface: mix("#282a36", "#44475a", 0.35), inset: "#21222c", line: "#44475a", ink: "#f8f8f2", ink2: mix("#f8f8f2", "#6272a4", 0.35), ink3: "#6272a4", accent: "#bd93f9", ok: "#50fa7b", bad: "#ff5555", warn: "#f1fa8c" }),
      ],
    },
  },
  {
    id: "tokyo-night",
    name: "Tokyo Night",
    license: "Apache-2.0 / MIT",
    source: "https://github.com/folke/tokyonight.nvim",
    modes: {
      light: [
        palette("day", "Day", tokyo({ bg: "#e1e2e7", bg_dark: "#d0d5e3", bg_highlight: "#c4c8da", fg: "#3760bf", fg_dark: "#6172b0", comment: "#848cb5", blue: "#2e7de9", green: "#587539", red: "#f52a65", yellow: "#8c6c3e" })),
      ],
      dark: [
        palette("night", "Night", tokyo({ bg: "#1a1b26", bg_dark: "#16161e", bg_highlight: "#292e42", fg: "#c0caf5", fg_dark: "#a9b1d6", comment: "#565f89", blue: "#7aa2f7", green: "#9ece6a", red: "#f7768e", yellow: "#e0af68" })),
        palette("storm", "Storm", tokyo({ bg: "#24283b", bg_dark: "#1f2335", bg_highlight: "#292e42", fg: "#c0caf5", fg_dark: "#a9b1d6", comment: "#565f89", blue: "#7aa2f7", green: "#9ece6a", red: "#f7768e", yellow: "#e0af68" })),
        palette("moon", "Moon", tokyo({ bg: "#222436", bg_dark: "#1e2030", bg_highlight: "#2f334d", fg: "#c8d3f5", fg_dark: "#828bb8", comment: "#636da6", blue: "#82aaff", green: "#c3e88d", red: "#ff757f", yellow: "#ffc777" })),
      ],
    },
  },
  {
    id: "rose-pine",
    name: "Rosé Pine",
    license: "MIT",
    source: "https://github.com/rose-pine/palette",
    modes: {
      light: [
        palette("dawn", "Dawn", rose({ base: "#faf4ed", surface: "#fffaf3", overlay: "#f2e9e1", muted: "#9893a5", subtle: "#797593", text: "#575279", love: "#b4637a", gold: "#ea9d34", pine: "#286983", iris: "#907aa9", highlightLow: "#f4ede8", highlightMed: "#dfdad9" })),
      ],
      dark: [
        palette("main", "Main", rose({ dark: true, base: "#191724", surface: "#1f1d2e", overlay: "#26233a", muted: "#6e6a86", subtle: "#908caa", text: "#e0def4", love: "#eb6f92", gold: "#f6c177", pine: "#31748f", iris: "#c4a7e7", highlightLow: "#21202e", highlightMed: "#403d52" })),
        palette("moon", "Moon", rose({ dark: true, base: "#232136", surface: "#2a273f", overlay: "#393552", muted: "#6e6a86", subtle: "#908caa", text: "#e0def4", love: "#eb6f92", gold: "#f6c177", pine: "#3e8fb0", iris: "#c4a7e7", highlightLow: "#2a283e", highlightMed: "#44415a" })),
      ],
    },
  },
  {
    id: "gruvbox",
    name: "Gruvbox",
    license: "MIT",
    source: "https://github.com/morhetz/gruvbox",
    modes: {
      light: [
        palette("medium", "Medium", gruvbox("#fbf1c7", GRUVBOX_LIGHT, false)),
        palette("hard", "Hard", gruvbox("#f9f5d7", GRUVBOX_LIGHT, false)),
        palette("soft", "Soft", gruvbox("#f2e5bc", GRUVBOX_LIGHT, false)),
      ],
      dark: [
        palette("medium", "Medium", gruvbox("#282828", GRUVBOX_DARK, true)),
        palette("hard", "Hard", gruvbox("#1d2021", GRUVBOX_DARK, true)),
        palette("soft", "Soft", gruvbox("#32302f", GRUVBOX_DARK, true)),
      ],
    },
  },
  {
    id: "solarized",
    name: "Solarized",
    license: "MIT",
    source: "https://github.com/altercation/solarized",
    modes: {
      light: [
        palette("light", "Light", { page: SOLARIZED.base3, canvas: SOLARIZED.base2, surface: SOLARIZED.base3, inset: mix(SOLARIZED.base3, SOLARIZED.base2, 0.5), line: SOLARIZED.base2, ink: SOLARIZED.base01, ink2: SOLARIZED.base00, ink3: SOLARIZED.base1, accent: SOLARIZED.blue, ok: SOLARIZED.green, bad: SOLARIZED.red, warn: SOLARIZED.yellow }),
      ],
      dark: [
        palette("dark", "Dark", { page: SOLARIZED.base03, canvas: mix(SOLARIZED.base03, SOLARIZED.base02, 0.5), surface: SOLARIZED.base02, inset: mix(SOLARIZED.base03, SOLARIZED.base02, 0.3), line: mix(SOLARIZED.base02, SOLARIZED.base01, 0.4), ink: SOLARIZED.base1, ink2: SOLARIZED.base0, ink3: SOLARIZED.base01, accent: SOLARIZED.blue, ok: SOLARIZED.green, bad: SOLARIZED.red, warn: SOLARIZED.yellow }),
      ],
    },
  },
  {
    id: "one",
    name: "One",
    license: "MIT",
    source: "https://github.com/atom/one-dark-syntax",
    modes: {
      light: [
        palette("light", "Light", { page: "#fafafa", canvas: "#f0f0f1", surface: "#ffffff", inset: "#f5f5f5", line: "#e5e5e6", ink: "#383a42", ink2: "#696c77", ink3: "#a0a1a7", accent: "#4078f2", ok: "#50a14f", bad: "#e45649", warn: "#c18401" }),
      ],
      dark: [
        palette("dark", "Dark", { page: "#282c34", canvas: "#21252b", surface: "#2c313a", inset: "#21252b", line: "#3e4451", ink: "#abb2bf", ink2: mix("#abb2bf", "#5c6370", 0.3), ink3: "#5c6370", accent: "#61afef", ok: "#98c379", bad: "#e06c75", warn: "#e5c07b" }),
      ],
    },
  },
  {
    id: "kanagawa",
    name: "Kanagawa",
    license: "MIT",
    source: "https://github.com/rebelot/kanagawa.nvim",
    modes: {
      light: [
        palette("lotus", "Lotus", { page: "#f2ecbc", canvas: "#e5ddb0", surface: mix("#f2ecbc", "#ffffff", 0.4), inset: "#e7dba0", line: "#dcd5ac", ink: "#545464", ink2: "#43436c", ink3: "#716e61", accent: "#4d699b", ok: "#6f894e", bad: "#c84053", warn: "#77713f" }),
      ],
      dark: [
        palette("wave", "Wave", { page: "#1f1f28", canvas: "#1a1a22", surface: "#2a2a37", inset: "#16161d", line: "#363646", ink: "#dcd7ba", ink2: "#c8c093", ink3: "#727169", accent: "#7e9cd8", ok: "#98bb6c", bad: "#e46876", warn: "#e6c384" }),
        palette("dragon", "Dragon", { page: "#181616", canvas: "#12120f", surface: "#282727", inset: "#0d0c0c", line: "#393836", ink: "#c5c9c5", ink2: "#a6a69c", ink3: "#737c73", accent: "#8ba4b0", ok: "#8a9a7b", bad: "#c4746e", warn: "#c4b28a" }),
      ],
    },
  },
  {
    id: "everforest",
    name: "Everforest",
    license: "MIT",
    source: "https://github.com/sainnhe/everforest",
    modes: {
      light: [
        palette("light", "Light", { page: "#fdf6e3", canvas: "#efebd4", surface: "#fffbef", inset: "#f4f0d9", line: "#e6e2cc", ink: "#5c6a72", ink2: "#829181", ink3: "#939f91", accent: "#8da101", ok: "#35a77c", bad: "#f85552", warn: "#dfa000" }),
      ],
      dark: [
        palette("dark", "Dark", { page: "#2d353b", canvas: "#232a2e", surface: "#343f44", inset: "#232a2e", line: "#475258", ink: "#d3c6aa", ink2: "#9da9a0", ink3: "#859289", accent: "#a7c080", ok: "#83c092", bad: "#e67e80", warn: "#dbbc7f" }),
      ],
    },
  },
  {
    id: "github",
    name: "GitHub",
    license: "MIT",
    source: "https://github.com/primer/primitives",
    modes: {
      light: [
        palette("light", "Light", github({ canvas: "#ffffff", subtle: "#f6f8fa", inset: "#f6f8fa", border: "#d1d9e0", fg: "#1f2328", muted: "#59636e", accent: "#0969da", success: "#1a7f37", danger: "#d1242f", attention: "#9a6700" })),
        palette("high-contrast", "High contrast", github({ canvas: "#ffffff", subtle: "#e6eaef", inset: "#eff2f5", border: "#20252c", fg: "#010409", muted: "#3d4450", accent: "#0349b4", success: "#055d20", danger: "#a0111f", attention: "#744500" })),
      ],
      dark: [
        palette("dark", "Dark", github({ canvas: "#0d1117", subtle: "#151b23", inset: "#010409", border: "#3d444d", fg: "#f0f6fc", muted: "#9198a1", accent: "#4493f8", success: "#3fb950", danger: "#f85149", attention: "#d29922" })),
        palette("dimmed", "Dimmed", github({ canvas: "#212830", subtle: "#262c36", inset: "#151b23", border: "#3d444d", fg: "#d1d7e0", muted: "#9198a1", accent: "#478be6", success: "#57ab5a", danger: "#e5534b", attention: "#c69026" })),
        palette("high-contrast", "High contrast", github({ canvas: "#010409", subtle: "#151b23", inset: "#010409", border: "#b7bdc8", fg: "#ffffff", muted: "#b7bdc8", accent: "#74b9ff", success: "#28d65f", danger: "#ff9492", attention: "#f0b72f" })),
      ],
    },
  },
];
