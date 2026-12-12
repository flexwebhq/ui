import type { Decorator, Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import { LocaleContext, toLocale } from "../src/docs/locale";
import registry from "../src/styles/themes/themes.json";
import "../src/styles/globals.css";
import "./docs-theme.css";

// Theme and mode are two independent choices (S8). Theme = the family, from the registry
// (src/styles/themes/themes.json), so issue #2 only adds token sets. Mode = light or dark, always both (S2). The
// decorator writes them as `data-theme` and `data-mode` on <html>, the same switch the panel and sites use.
// `data-variant` (a family's extra palettes in one mode) is part of the token contract; its toolbar control comes with
// the first family that has variants (#2), so it is cleared here.
const MODES = ["light", "dark"] as const;
type Mode = (typeof MODES)[number];
const DEFAULT_THEME = registry[0]?.id ?? "flexweb";
const toTheme = (value: unknown) => (registry.some((family) => family.id === value) ? (value as string) : DEFAULT_THEME);
const toMode = (value: unknown): Mode => (MODES.includes(value as Mode) ? (value as Mode) : "light");

const WithTheme: Decorator = (Story, context) => {
  const theme = toTheme(context.globals.theme);
  const mode = toMode(context.globals.mode);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.mode = mode;
    delete root.dataset.variant;
  }, [theme, mode]);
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
  decorators: [WithTheme, WithLocale],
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
  initialGlobals: { locale: "es", theme: DEFAULT_THEME, mode: "light" },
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
