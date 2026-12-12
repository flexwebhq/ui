import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Decorator, Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import { LocaleContext, toLocale } from "../src/docs/locale";
import registry from "../src/styles/themes/themes.json";
import "../src/styles/globals.css";
import "./docs-theme.css";

// Themes come from the registry (src/styles/themes/themes.json), so a new theme is a token file plus one entry. Light
// and dark are always both available (S2). The theme is a data attribute on <html>, the same switch the panel and
// sites use; the toolbar value is the label "<family> <variant>", the attribute value is the registry id.
const themeLabel = (entry: (typeof registry)[number]) => `${entry.family} ${entry.variant}`;
const withTheme = withThemeByDataAttribute({
  themes: Object.fromEntries(registry.map((entry) => [themeLabel(entry), entry.id])),
  defaultTheme: registry[0] ? themeLabel(registry[0]) : "",
  attributeName: "data-theme",
});

// `data-scheme` (light or dark) follows the active theme, so `dark:` utilities and brand overrides work for every family.
const WithScheme: Decorator = (Story, context) => {
  const selected = (context.globals.theme as string | undefined) ?? "";
  const entry = registry.find((item) => themeLabel(item) === selected) ?? registry[0];
  const scheme = entry?.scheme ?? "light";
  useEffect(() => {
    document.documentElement.dataset.scheme = scheme;
  }, [scheme]);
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
  decorators: [withTheme, WithScheme, WithLocale],
  globalTypes: {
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
  initialGlobals: { locale: "es", theme: registry[0] ? themeLabel(registry[0]) : "" },
  parameters: {
    options: {
      storySort: {
        method: "alphabetical",
        order: ["00 Foundations", "01 Atoms", "02 Molecules", "03 Organisms", "04 Templates", "05 Pages", "*"],
      },
    },
    controls: { expanded: true },
    // The a11y panel reports violations as errors; scripts/a11y.mjs enforces them in CI for both themes.
    a11y: { test: "error" },
    backgrounds: { disable: true },
    viewport: { options: viewports },
  },
};

export default preview;
