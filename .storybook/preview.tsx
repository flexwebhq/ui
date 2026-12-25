import type { Decorator, Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import { LocaleContext, toLocale } from "../src/docs/locale";
import registry from "../src/styles/themes/themes.json";
import "../src/styles/globals.css";
import "./docs-theme.css";

// Theme, mode and variant (issue #2). Theme = the family, from the registry (src/styles/themes/themes.json). Mode =
// light or dark, always both. Variant = one of the family's extra palettes in that mode; its toolbar control
// (.storybook/manager.tsx) appears only for families that have them. The decorator writes them as `data-theme`,
// `data-mode` and `data-variant` on <html>, the same switch the panel and sites use. A variant that is not listed for
// the current family and mode, or is the mode's default palette, sets no `data-variant`.
const MODES = ["light", "dark"] as const;
type Mode = (typeof MODES)[number];
const DEFAULT_THEME = registry[0]?.id ?? "flexweb";
const toTheme = (value: unknown) => (registry.some((family) => family.id === value) ? (value as string) : DEFAULT_THEME);
const toMode = (value: unknown): Mode => (MODES.includes(value as Mode) ? (value as Mode) : "light");
const toVariant = (theme: string, mode: Mode, value: unknown) => {
  const palettes = registry.find((family) => family.id === theme)?.modes[mode] ?? [];
  const index = palettes.findIndex((palette) => palette.id === value);
  return index > 0 ? (value as string) : undefined;
};

const WithTheme: Decorator = (Story, context) => {
  const theme = toTheme(context.globals.theme);
  const mode = toMode(context.globals.mode);
  const variant = toVariant(theme, mode, context.globals.variant);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.mode = mode;
    if (variant) root.dataset.variant = variant;
    else delete root.dataset.variant;
  }, [theme, mode, variant]);
  return <Story />;
};

// Accessibility modes (issue #2): direction, text size, reduced motion, density and forced colors. The decorator writes
// them as attributes on <html> (src/styles/modes.css); the default value of each removes its attribute (`dir` is always
// set). An invalid value falls back to the default. Color vision is the a11y addon's own "Vision" tool.
// URL globals arrive typed (`textSize:200` is the number 200), so compare as strings.
const pick = <T extends string>(allowed: readonly T[], value: unknown): T =>
  allowed.find((item) => item === String(value)) ?? allowed[0]!;
const DIRECTIONS = ["ltr", "rtl"] as const;
const TEXT_SIZES = ["100", "125", "200"] as const;
const MOTIONS = ["full", "reduce"] as const;
const DENSITIES = ["comfortable", "compact"] as const;
const FORCED_COLORS = ["off", "active"] as const;

const WithA11yModes: Decorator = (Story, context) => {
  const dir = pick(DIRECTIONS, context.globals.dir);
  const textSize = pick(TEXT_SIZES, context.globals.textSize);
  const motion = pick(MOTIONS, context.globals.motion);
  const density = pick(DENSITIES, context.globals.density);
  const forcedColors = pick(FORCED_COLORS, context.globals.forcedColors);
  useEffect(() => {
    const root = document.documentElement;
    const set = (name: string, value: string | undefined) => {
      if (value) root.dataset[name] = value;
      else delete root.dataset[name];
    };
    root.dir = dir;
    set("textSize", textSize === "100" ? undefined : textSize);
    set("motion", motion === "reduce" ? "reduce" : undefined);
    set("density", density === "compact" ? "compact" : undefined);
    set("forcedColors", forcedColors === "active" ? "active" : undefined);
  }, [dir, textSize, motion, density, forcedColors]);
  return <Story />;
};

// Phones, tablets and desktops; the toolbar rotate button swaps width and height (landscape).
const viewport = (name: string, width: number, height: number, type: "mobile" | "tablet" | "desktop") => ({
  name,
  styles: { width: `${width}px`, height: `${height}px` },
  type,
});
const viewports = {
  "mobile-iphone-se": viewport("Mobile · iPhone SE (375×667)", 375, 667, "mobile"),
  "mobile-iphone-15": viewport("Mobile · iPhone 15 (393×852)", 393, 852, "mobile"),
  "mobile-iphone-15-pro-max": viewport("Mobile · iPhone 15 Pro Max (430×932)", 430, 932, "mobile"),
  "mobile-pixel-8": viewport("Mobile · Pixel 8 (412×915)", 412, 915, "mobile"),
  "mobile-galaxy-s24": viewport("Mobile · Galaxy S24 (360×780)", 360, 780, "mobile"),
  "tablet-ipad-mini": viewport("Tablet · iPad Mini (768×1024)", 768, 1024, "tablet"),
  "tablet-ipad-air": viewport("Tablet · iPad Air (820×1180)", 820, 1180, "tablet"),
  "tablet-ipad-pro-12-9": viewport('Tablet · iPad Pro 12.9" (1024×1366)', 1024, 1366, "tablet"),
  "tablet-galaxy-tab-s9": viewport("Tablet · Galaxy Tab S9 (800×1280)", 800, 1280, "tablet"),
  "desktop-1280x800": viewport("Desktop · 1280×800", 1280, 800, "desktop"),
  "desktop-1366x768": viewport("Desktop · 1366×768", 1366, 768, "desktop"),
  "desktop-1440x900": viewport("Desktop · 1440×900", 1440, 900, "desktop"),
  "desktop-1536x864": viewport("Desktop · 1536×864", 1536, 864, "desktop"),
  "desktop-1920x1080": viewport("Desktop · 1920×1080", 1920, 1080, "desktop"),
  "desktop-2560x1440": viewport("Desktop · 2560×1440", 2560, 1440, "desktop"),
};

// Demo copy of the components in Spanish and English (content only, never the Storybook UI or docs); <html lang> follows the toolbar so screen readers and axe see the right language.
const WithLocale: Decorator = (Story, context) => {
  const locale = toLocale(context.globals.locale);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return (
    <LocaleContext.Provider value={locale}>
      <Story />
    </LocaleContext.Provider>
  );
};

const preview: Preview = {
  decorators: [WithTheme, WithA11yModes, WithLocale],
  globalTypes: {
    theme: {
      description: "Theme (family)",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        dynamicTitle: true,
        items: registry.map((family) => ({ value: family.id, title: family.name })),
      },
    },
    mode: {
      description: "Mode (light or dark)",
      toolbar: {
        title: "Mode",
        icon: "mirror",
        dynamicTitle: true,
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
      },
    },
    // No toolbar entry: the Variant tool in manager.tsx renders it only for families with variants in the mode.
    variant: { description: "Palette variant of the theme in the current mode (empty = the mode's default)" },
    dir: {
      description: "Text direction",
      toolbar: { title: "Direction", icon: "transfer", dynamicTitle: true, items: [{ value: "ltr", title: "LTR" }, { value: "rtl", title: "RTL" }] },
    },
    textSize: {
      description: "Text size (WCAG 1.4.4)",
      toolbar: {
        title: "Text size",
        icon: "zoom",
        dynamicTitle: true,
        items: [{ value: "100", title: "100 %" }, { value: "125", title: "125 %" }, { value: "200", title: "200 %" }],
      },
    },
    motion: {
      description: "Motion (Reduced forces the prefers-reduced-motion behavior)",
      toolbar: { title: "Motion", icon: "play", dynamicTitle: true, items: [{ value: "full", title: "Full" }, { value: "reduce", title: "Reduced" }] },
    },
    density: {
      description: "Density (token-driven spacing)",
      toolbar: {
        title: "Density",
        icon: "ruler",
        dynamicTitle: true,
        items: [{ value: "comfortable", title: "Comfortable" }, { value: "compact", title: "Compact" }],
      },
    },
    forcedColors: {
      description: "Forced colors (emulates forced-colors: active)",
      toolbar: {
        title: "Forced colors",
        icon: "contrast",
        dynamicTitle: true,
        items: [{ value: "off", title: "Off" }, { value: "active", title: "Active" }],
      },
    },
    locale: {
      description: "Component demo content language",
      toolbar: {
        title: "Content",
        icon: "globe",
        dynamicTitle: true,
        items: [
          { value: "es", title: "Español" },
          { value: "en", title: "English" },
        ],
      },
    },
  },
  // Stories never set `globals` (that locks the toolbar); they use `parameters.initialGlobals`.
  initialGlobals: {
    locale: "es",
    theme: DEFAULT_THEME,
    mode: "light",
    variant: "",
    dir: "ltr",
    textSize: "100",
    motion: "full",
    density: "comfortable",
    forcedColors: "off",
  },
  parameters: {
    options: {
      storySort: {
        method: "alphabetical",
        order: ["00 Foundations", "01 Atoms", "02 Molecules", "03 Organisms", "04 Templates", "05 Pages", "*"],
      },
    },
    controls: { expanded: true },
    // The a11y panel reports violations as errors; scripts/a11y.mjs enforces them in CI for every theme family in light and dark.
    a11y: { test: "error" },
    backgrounds: { disable: true },
    viewport: { options: viewports },
  },
};

export default preview;
