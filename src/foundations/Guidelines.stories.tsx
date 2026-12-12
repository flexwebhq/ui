import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy } from "@/docs/locale";

function GuidelineList() {
  const copy = useCopy({
    es: {
      title: "Guías",
      intro: "Reglas que todo componente de Flexweb UI cumple antes de entrar al Storybook.",
      rules: [
        ["Tokens, nunca valores", "Colores, tipografía, espaciado, radios, sombras y movimiento salen de src/styles/tokens.css. Ningún componente escribe un hex u oklch propio."],
        ["Claro y oscuro, siempre", "Cada historia se ve y pasa a11y en los dos temas. El tema es data-theme en <html>; sin atributo manda la preferencia del sistema."],
        ["Contraste AA", "Texto de acento y rellenos sólidos con accent-ink; accent solo decora. ink-3 solo sobre page, surface o inset."],
        ["Accesible por defecto", "Todo control tiene nombre accesible, foco visible (anillo accent-ink) y no depende solo del color."],
        ["Movimiento con respeto", "Transiciones de 0.15 s; con prefers-reduced-motion se apagan."],
        ["Atomic Design", "00 Foundations, 01 Atoms, 02 Molecules, 03 Organisms, 04 Templates, 05 Pages. Cada componente tiene su propia página de documentación."],
        ["shadcn/ui y Lucide", "Estructura de shadcn/ui sobre nuestros tokens; íconos de Lucide con trazo de 2 px."],
        ["Licencias limpias", "Paquete MIT redistribuible: nada de React Bits (MIT + Commons Clause) ni de otra fuente no redistribuible."],
      ],
    },
    en: {
      title: "Guidelines",
      intro: "Rules every Flexweb UI component meets before it enters Storybook.",
      rules: [
        ["Tokens, never values", "Colors, type, spacing, radius, shadows and motion come from src/styles/tokens.css. No component writes its own hex or oklch."],
        ["Light and dark, always", "Every story renders and passes a11y in both themes. The theme is data-theme on <html>; without it the OS preference wins."],
        ["AA contrast", "Accent text and solid fills use accent-ink; accent only decorates. ink-3 only on page, surface or inset."],
        ["Accessible by default", "Every control has an accessible name, a visible focus ring (accent-ink) and never relies on color alone."],
        ["Respectful motion", "0.15 s transitions; prefers-reduced-motion turns them off."],
        ["Atomic Design", "00 Foundations, 01 Atoms, 02 Molecules, 03 Organisms, 04 Templates, 05 Pages. Each component has its own docs page."],
        ["shadcn/ui and Lucide", "shadcn/ui structure on our tokens; Lucide icons with a 2 px stroke."],
        ["Clean licenses", "Redistributable MIT package: no React Bits (MIT + Commons Clause) or any other non-redistributable source."],
      ],
    },
  });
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
          "The rules for every component: tokens only, light and dark always, WCAG AA contrast, accessible names and focus, reduced motion, Atomic Design levels with one docs page per component, shadcn/ui with Lucide, and license hygiene.",
      },
    },
  },
} satisfies Meta<typeof GuidelineList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Rules: Story = {};
