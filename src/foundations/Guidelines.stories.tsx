import type { Meta, StoryObj } from "@storybook/react-vite";

const copy = {
  title: "Guidelines",
  intro: "Rules every Flexweb UI component meets before it enters Storybook.",
  rules: [
    ["Tokens, never values", "Colors, type, spacing, radius, shadows and motion come from src/styles/tokens.css. No component writes its own hex or oklch."],
    ["Light and dark, always", "Theme and mode are separate choices: data-theme on <html> is the family (Flexweb today), data-mode is light or dark. Every story renders and passes a11y in light and dark of every family. Without data-mode the OS preference wins."],
    ["AA contrast", "Accent text and solid fills use accent-ink; accent only decorates. ink-3 only on page, surface or inset."],
    ["Accessible by default", "Every control has an accessible name, a visible focus ring (accent-ink) and never relies on color alone."],
    ["Respectful motion", "0.15 s transitions; prefers-reduced-motion turns them off."],
    ["Atomic Design", "00 Foundations, 01 Atoms, 02 Molecules, 03 Organisms, 04 Templates, 05 Pages. Each component has its own docs page."],
    ["shadcn/ui and Lucide", "shadcn/ui structure on our tokens; Lucide icons with a 2 px stroke."],
    ["Clean licenses", "Redistributable MIT package: no React Bits (MIT + Commons Clause) or any other non-redistributable source."],
    ["Two layers: theme and brand", "Tokens live in the `fw-theme` cascade layer (tokens.css plus one file per theme family in src/styles/themes/, registered in themes.json). A company brand sits above it in the `fw-brand` layer (brand.css): when the host sets `data-brand` on <html>, it may override only `--accent` and `--accent-ink` (from `--brand-accent`, `--brand-accent-ink-light`, `--brand-accent-ink-dark`) and supply a logo through `--brand-logo`. Missing inputs fall back to the theme. The brand owner supplies AA-safe ink colors; no component reads the brand directly."],
    ["Adding a theme family", "One CSS file with a block per palette (default light, default dark, optional variants selected by data-variant) defining every semantic token, one entry in themes.json and one @import in themes/index.css. The toolbar, the contrast test and the a11y run cover it automatically."],
    ["Viewports and content language", "The toolbar offers phone, tablet and desktop viewports with rotation. The `Content` toolbar switches the es / en demo copy of the components only; Storybook UI and docs are English."],
  ],
};

function GuidelineList() {
  return (
    <main className="grid max-w-3xl gap-6 bg-page p-6 text-ink">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold">{copy.title}</h1>
        <p className="text-ink-2">{copy.intro}</p>
      </header>
      <ol className="grid gap-3">
        {copy.rules.map(([rule, detail]) => (
          <li key={rule} className="grid gap-1 rounded-xl bg-surface p-4 shadow-ring">
            <h2 className="font-semibold">{rule}</h2>
            <p className="text-ink-2">{detail}</p>
          </li>
        ))}
      </ol>
    </main>
  );
}

const meta = {
  title: "00 Foundations/Guidelines",
  component: GuidelineList,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The rules for every component: tokens only, light and dark always (mode separate from the theme family), WCAG AA contrast, accessible names and focus, reduced motion, Atomic Design levels with one docs page per component, shadcn/ui with Lucide, license hygiene, and the token layers: theme families (one file each) under an optional brand layer that may override only the accent.",
      },
    },
  },
} satisfies Meta<typeof GuidelineList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Rules: Story = {};
