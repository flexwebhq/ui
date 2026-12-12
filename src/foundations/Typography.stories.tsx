import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";

const scale = [
  { token: "size-3xl", px: 30, use: { es: "Título de página", en: "Page title" } },
  { token: "size-2xl", px: 24, use: { es: "Título de sección", en: "Section title" } },
  { token: "size-xl", px: 20, use: { es: "Subtítulo", en: "Subtitle" } },
  { token: "size-lg", px: 16, use: { es: "Texto destacado", en: "Lead text" } },
  { token: "size-base", px: 14, use: { es: "Texto base del panel", en: "Panel body text" } },
  { token: "size-sm", px: 13, use: { es: "Etiquetas y ayudas", en: "Labels and hints" } },
  { token: "size-xs", px: 12, use: { es: "Insignias y metadatos", en: "Badges and metadata" } },
] as const;

function TypeScale() {
  const copy = useCopy({
    es: {
      title: "Tipografía",
      intro:
        "Pilas tipográficas del sistema (sin fuentes de red): ui-sans-serif para la interfaz y ui-monospace para código, rutas e IDs. Base de 14 px, interlineado 1.5 para texto y 1.25 para títulos.",
      sample: "El agente preparó tres cambios para revisar",
      stacks: "Familias",
      weights: "Pesos: 400 texto, 500 etiquetas y botones, 600 títulos.",
    },
    en: {
      title: "Typography",
      intro:
        "System font stacks (no network fonts): ui-sans-serif for the interface and ui-monospace for code, paths and IDs. 14 px base, 1.5 line height for text and 1.25 for headings.",
      sample: "The agent prepared three changes to review",
      stacks: "Families",
      weights: "Weights: 400 body, 500 labels and buttons, 600 headings.",
    },
  });
  const locale = useCopy({ es: "es", en: "en" } as const);
  return (
    <main className="grid max-w-4xl gap-8 bg-page p-6 text-ink">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold">{copy.title}</h1>
        <p className="text-ink-2">{copy.intro}</p>
      </header>
      <ul className="grid gap-1 rounded-xl bg-surface p-4 shadow-ring">
        {scale.map((step) => (
          <li key={step.token} className="grid grid-cols-[9rem_1fr] items-baseline gap-4 border-b border-line py-3 last:border-0">
            <span className="grid text-sm text-ink-2">
              <code className="font-mono">--{step.token}</code>
              <span>
                {step.px} px · {step.use[locale]}
              </span>
            </span>
            <span style={{ fontSize: `var(--${step.token})`, lineHeight: "var(--line-tight)" }}>{copy.sample}</span>
          </li>
        ))}
      </ul>
      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">{copy.stacks}</h2>
        <p className="font-sans text-lg">--font-ui · Aa Bb Cc 0123456789</p>
        <p className="font-mono text-lg">--font-code · pages/about-us.json</p>
        <p className="text-ink-2">{copy.weights}</p>
      </section>
    </main>
  );
}

const meta = {
  title: "00 Foundations/Typography",
  component: TypeScale,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The type scale (`--size-*` tokens, Tailwind `text-xs` to `text-3xl`) and the two font stacks. Use the Heading and Text atoms instead of setting sizes by hand.",
      },
    },
  },
} satisfies Meta<typeof TypeScale>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scale: Story = {};
