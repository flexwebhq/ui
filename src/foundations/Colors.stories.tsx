import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";

type Token = { name: string; es: string; en: string };

const groups: { es: string; en: string; tokens: Token[] }[] = [
  {
    es: "Fondos",
    en: "Backgrounds",
    tokens: [
      { name: "page", es: "Fondo de la página.", en: "Page background." },
      { name: "canvas", es: "Zonas de trabajo detrás de las tarjetas.", en: "Work areas behind cards." },
      { name: "surface", es: "Tarjetas, paneles y menús.", en: "Cards, panels and menus." },
      { name: "inset", es: "Bloques hundidos dentro de una superficie.", en: "Sunken blocks inside a surface." },
      { name: "field", es: "Campos de formulario y chips.", en: "Form fields and chips." },
      { name: "hover", es: "Hover suave en filas.", en: "Soft row hover." },
      { name: "hover-2", es: "Hover de botones y selección.", en: "Button hover and selection." },
      { name: "line", es: "Divisores y bordes.", en: "Dividers and borders." },
    ],
  },
  {
    es: "Texto",
    en: "Text",
    tokens: [
      { name: "ink", es: "Texto principal.", en: "Primary text." },
      { name: "ink-2", es: "Texto secundario.", en: "Secondary text." },
      { name: "ink-3", es: "Metadatos; solo sobre page, surface o inset.", en: "Metadata; on page, surface or inset only." },
    ],
  },
  {
    es: "Acento y estados",
    en: "Accent and status",
    tokens: [
      { name: "accent", es: "Tono de marca: decoración, puntos y anillos. Nunca texto.", en: "Brand tone: decoration, dots and rings. Never text." },
      { name: "accent-ink", es: "Texto de acento y rellenos sólidos (AA en ambos temas).", en: "Accent text and solid fills (AA in both themes)." },
      { name: "on-accent", es: "Texto sobre accent-ink o bad.", en: "Text on accent-ink or bad." },
      { name: "accent-bg", es: "Fondo suave de acento.", en: "Soft accent background." },
      { name: "ok", es: "Éxito, adiciones.", en: "Success, additions." },
      { name: "ok-bg", es: "Fondo de éxito.", en: "Success background." },
      { name: "bad", es: "Error, eliminaciones.", en: "Error, removals." },
      { name: "bad-bg", es: "Fondo de error.", en: "Error background." },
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
];

function ColorTokens() {
  const copy = useCopy({
    es: {
      title: "Colores",
      intro:
        "Tokens semánticos en propiedades CSS (src/styles/tokens.css): la única fuente de color del panel y de los sitios. Cambiá el tema en la barra superior: cada token cambia de valor, los nombres no.",
      pairs: "Pares de texto aprobados (WCAG AA)",
      on: "sobre",
    },
    en: {
      title: "Colors",
      intro:
        "Semantic tokens as CSS custom properties (src/styles/tokens.css): the only source of color for the panel and for sites. Switch the theme in the toolbar: every token changes its value, never its name.",
      pairs: "Approved text pairs (WCAG AA)",
      on: "on",
    },
  });
  const locale = useCopy({ es: "es", en: "en" } as const);
  return (
    <main className="grid max-w-4xl gap-8 bg-page p-6 text-ink">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold">{copy.title}</h1>
        <p className="text-ink-2">{copy.intro}</p>
      </header>
      {groups.map((group) => (
        <section key={group.en} className="grid gap-3">
          <h2 className="text-lg font-semibold">{group[locale]}</h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
            {group.tokens.map((token) => (
              <li key={token.name} className="grid gap-2 rounded-xl bg-surface p-3 shadow-ring">
                <div className="h-14 rounded-md shadow-ring" style={{ background: `var(--${token.name})` }} aria-hidden />
                <code className="font-mono text-sm">--{token.name}</code>
                <p className="text-sm text-ink-2">{token[locale]}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">{copy.pairs}</h2>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
          {pairs.map(([fg, bg]) => (
            <li
              key={`${fg}-${bg}`}
              className="rounded-md px-3 py-2 text-sm shadow-ring"
              style={{ color: `var(--${fg})`, background: `var(--${bg})` }}
            >
              {fg} {copy.on} {bg}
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
          "Color tokens for light and dark, with tones from beautifului.dev. Components never hard-code colors: they use these tokens through Tailwind utilities (`bg-surface`, `text-ink-2`) or `var(--token)`. Raw `accent` fails WCAG AA as text in light (3.46:1), so accent-colored text and solid fills use `accent-ink`. `ink-3` is only for page, surface and inset backgrounds. `npm test` checks every approved pair in both themes.",
      },
    },
  },
} satisfies Meta<typeof ColorTokens>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Palette: Story = {};
