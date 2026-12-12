import type { Meta, StoryObj } from "@storybook/react-vite";
const steps = [1, 2, 3, 4, 6, 8, 12, 16];
const corners = ["corner-sm", "corner-md", "corner-xl"];

function SpacingTokens() {
  return (
    <main className="grid max-w-4xl gap-8 bg-page p-6 text-ink">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold">Spacing, radius and elevation</h1>
        <p className="text-ink-2">A 4 px grid (--space). Tailwind utilities multiply the base: p-2 is 8 px, gap-4 is 16 px. Radius and shadows are tokens too.</p>
      </header>
      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">Spacing</h2>
        <ul className="grid gap-2">
          {steps.map((step) => (
            <li key={step} className="grid grid-cols-[7rem_1fr] items-center gap-4 text-sm">
              <code className="font-mono text-ink-2">
                {step} · {step * 4} px
              </code>
              <span className="h-4 rounded-sm bg-accent" style={{ width: `calc(var(--space) * ${step})` }} aria-hidden />
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">Radius</h2>
        <ul className="flex flex-wrap gap-4">
          {corners.map((corner) => (
            <li key={corner} className="grid justify-items-center gap-2 text-sm">
              <span className="size-16 bg-surface shadow-ring" style={{ borderRadius: `var(--${corner})` }} aria-hidden />
              <code className="font-mono text-ink-2">--{corner}</code>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">Elevation</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <p className="rounded-xl bg-surface p-4 shadow-ring">1 px ring (--ring): card, field and secondary button edges.</p>
          <p className="rounded-xl bg-surface p-4 shadow-soft">Soft layered shadow (--shadow): floating menus and dialogs.</p>
        </div>
        <p className="text-ink-2">Motion: --duration 0.15 s with --easing; turned off by prefers-reduced-motion.</p>
      </section>
    </main>
  );
}

const meta = {
  title: "00 Foundations/Spacing",
  component: SpacingTokens,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Spacing on a 4 px grid, the three radii (`--corner-sm` 4 px, `--corner-md` 6 px, `--corner-xl` 12 px), the 1 px ring and the soft shadow, and the motion tokens. Components space and round with these tokens only.",
      },
    },
  },
} satisfies Meta<typeof SpacingTokens>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scale: Story = {};
