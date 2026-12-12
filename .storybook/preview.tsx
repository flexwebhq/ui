import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Decorator, Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import { LocaleContext, toLocale } from "../src/docs/locale";
import "../src/styles/globals.css";
import "./docs-theme.css";

// Light and dark always (S2): the theme is a data attribute on <html>, the same switch the panel and sites use.
const withTheme = withThemeByDataAttribute({
  themes: { light: "light", dark: "dark" },
  defaultTheme: "light",
  attributeName: "data-theme",
});

// Demo copy in Spanish and English; <html lang> follows the toolbar so screen readers and axe see the right language.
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
  decorators: [withTheme, WithLocale],
  globalTypes: {
    locale: {
      description: "Demo copy language",
      toolbar: {
        title: "Language",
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
  initialGlobals: { locale: "es", theme: "light" },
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
  },
};

export default preview;
