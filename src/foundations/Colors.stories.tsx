import type { Meta, StoryObj } from "@storybook/react-vite";
type Token = { name: string; description: string };

const groups: { title: string; tokens: Token[] }[] = [
  {
    title: "Backgrounds",
    tokens: [
      { name: "page", description: "Page background." },
      { name: "canvas", description: "Work areas behind cards." },
      { name: "surface", description: "Cards, panels and menus." },
      { name: "inset", description: "Sunken blocks inside a surface." },
      { name: "field", description: "Form fields and chips." },
      { name: "hover", description: "Soft row hover." },
      { name: "hover-2", description: "Button hover and selection." },
      { name: "line", description: "Dividers and borders." },
    ],
  },
  {
    title: "Text",
    tokens: [
      { name: "ink", description: "Primary text." },
      { name: "ink-2", description: "Secondary text." },
      { name: "ink-3", description: "Metadata; on page, surface or inset only." },
    ],
  },
  {
    title: "Accent and status",
    tokens: [
      { name: "accent", description: "Brand tone: decoration, dots and rings. Never text." },
      { name: "accent-ink", description: "Accent text and solid fills (AA in both modes)." },
      { name: "on-accent", description: "Text on accent-ink or bad." },
      { name: "accent-bg", description: "Soft accent background." },
      { name: "ok", description: "Success, additions." },
      { name: "ok-bg", description: "Success background." },
      { name: "bad", description: "Error, removals." },
      { name: "bad-bg", description: "Error background." },
      { name: "warn", description: "Warnings and pending states." },
      { name: "warn-bg", description: "Warning background." },
    ],
  },
];

// Text pairs approved for AA (scripts/contrast.test.mjs checks the same list from the token values).
const pairs: [string, string][] = [
  ["ink", "page"],
  ["ink-2", "canvas"],
  ["ink-3", "surface"],
  ["accent-ink", "page"],
  ["accent-ink", "accent-bg"],
  ["on-accent", "accent-ink"],
  ["ok", "ok-bg"],
  ["bad", "bad-bg"],
  ["warn", "warn-bg"],
];

function ColorTokens() {
  return (
    <main className="grid max-w-4xl gap-8 bg-page p-6 text-ink">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold">Colors</h1>
        <p className="text-ink-2">Semantic tokens as CSS custom properties (src/styles/tokens.css and the theme files in src/styles/themes/): the only source of color for the panel and for sites. Switch the theme or the mode in the toolbar: every token changes its value, never its name.</p>
      </header>
      {groups.map((group) => (
        <section key={group.title} className="grid gap-3">
          <h2 className="text-lg font-semibold">{group.title}</h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
            {group.tokens.map((token) => (
              <li key={token.name} className="grid gap-2 rounded-xl bg-surface p-3 shadow-ring">
                <div className="h-14 rounded-md shadow-ring" style={{ background: `var(--${token.name})` }} aria-hidden />
                <code className="font-mono text-sm">--{token.name}</code>
                <p className="text-sm text-ink-2">{token.description}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">Approved text pairs (WCAG AA)</h2>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
          {pairs.map(([fg, bg]) => (
            <li
              key={`${fg}-${bg}`}
              className="rounded-md px-3 py-2 text-sm shadow-ring"
              style={{ color: `var(--${fg})`, background: `var(--${bg})` }}
            >
              {fg} on {bg}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

const meta = {
  title: "00 Foundations/Colors",
  component: ColorTokens,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Color tokens for light and dark, with tones from beautifului.dev. Components never hard-code colors: they use these tokens through Tailwind utilities (`bg-surface`, `text-ink-2`) or `var(--token)`. Raw `accent` fails WCAG AA as text in light (3.46:1), so accent-colored text and solid fills use `accent-ink`. `ink-3` is only for page, surface and inset backgrounds. `npm test` checks every approved pair in light and dark.",
      },
    },
  },
} satisfies Meta<typeof ColorTokens>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Palette: Story = {};
