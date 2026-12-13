import type { Decorator, Preview } from "@storybook/react-vite";
import { mswLoader } from "msw-storybook-addon/csf3";
import { useEffect } from "react";
import { LocaleContext, toLocale } from "../src/docs/locale";
import { ROLE_NAMES, RoleContext, toRole } from "../src/docs/role";
import { toolbarViewports } from "../src/docs/viewports";
import { ROLES, fixtureHandlers, setFixtureRole } from "../src/fixtures";
import registry from "../src/styles/themes/themes.json";
import "../src/styles/globals.css";
import "./docs-theme.css";
import { setupMsw } from "./msw";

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

// The demo role feeds the fixtures: the MSW handlers answer with its session and apps, and `useRole()` reads it.
const WithRole: Decorator = (Story, context) => {
  const role = toRole(context.globals.role);
  setFixtureRole(role);
  return (
    <RoleContext.Provider value={role}>
      <Story />
    </RoleContext.Provider>
  );
};

const preview: Preview = {
  decorators: [WithTheme, WithLocale, WithRole],
  // Mock Service Worker (public/mockServiceWorker.js, or a fetch wrapper over plain http; see msw.ts).
  loaders: [mswLoader(setupMsw)],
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
    role: {
      description: "Demo role: the fixtures answer with its session, permissions and apps",
      toolbar: {
        title: "Role",
        icon: "user",
        dynamicTitle: true,
        items: ROLES.map((role) => ({ value: role, title: ROLE_NAMES[role].en })),
      },
    },
  },
  // Stories never set `globals` (that locks the toolbar); they use `parameters.initialGlobals`.
  initialGlobals: { locale: "es", theme: DEFAULT_THEME, mode: "light", role: "site-admin" },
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
    viewport: { options: toolbarViewports },
    // Keyed handlers: a story replaces `fixtures` (or adds its own keys) in `parameters.msw.handlers`.
    msw: { handlers: { fixtures: fixtureHandlers } },
  },
};

export default preview;
