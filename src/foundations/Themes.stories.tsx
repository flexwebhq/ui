import type { Meta, StoryObj } from "@storybook/react-vite";
import registry from "../styles/themes/themes.json";
import tokenData from "../styles/themes/tokens.json";

type Deviation = { token: string; upstream: string; value: string };
type Palette = { id: string; name: string; derived?: string; deviations?: Deviation[] };
type Family = {
  id: string;
  name: string;
  license: string;
  source: string;
  modes: Record<"light" | "dark", Palette[]>;
};
type Check = { fg: string; bg: string; min: number; ratio: number };
type Entry = { tokens: Record<string, string>; checks: Check[] };

const families = registry as unknown as Family[];
const data = tokenData as unknown as Record<string, Entry>;
const modes = ["light", "dark"] as const;
// Tokens that hold shadows, not colors: shown as values without a swatch.
const nonColor = new Set(["ring", "shadow"]);

const th = "px-2 py-1 text-left font-medium text-ink-2";
const td = "px-2 py-1 align-middle";

function PaletteDetails({ family, mode, palette, index }: { family: Family; mode: "light" | "dark"; palette: Palette; index: number }) {
  const entry = data[`${family.id}/${mode}/${palette.id}`];
  const heading = `${family.name} ${palette.name} — ${mode}, ${index === 0 ? "default" : "variant"}`;
  const deviations = palette.deviations ?? [];
  return (
    <details className="rounded-xl bg-surface p-3 shadow-ring">
      <summary className="cursor-pointer font-medium text-ink">{heading}</summary>
      {entry ? (
        <div className="mt-3 grid gap-4">
          {palette.derived ? <p className="text-sm text-ink-2">Derived palette: {palette.derived}</p> : null}
          <table className="w-full max-w-2xl text-sm">
            <caption className="pb-1 text-left text-ink-2">Tokens of {heading}</caption>
            <thead>
              <tr>
                <th scope="col" className={th}>Token</th>
                <th scope="col" className={th}>Swatch</th>
                <th scope="col" className={th}>Value</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(entry.tokens).map(([name, value]) => (
                <tr key={name} className="border-t border-line">
                  <th scope="row" className={`${td} text-left font-mono font-normal text-ink`}>{name}</th>
                  <td className={td}>
                    {nonColor.has(name) ? null : (
                      <div className="h-4 w-8 rounded-sm shadow-ring" style={{ background: value }} aria-hidden />
                    )}
                  </td>
                  <td className={td}><code className="font-mono text-ink-2">{value}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="w-full max-w-2xl text-sm">
            <caption className="pb-1 text-left text-ink-2">WCAG AA results of {heading}</caption>
            <thead>
              <tr>
                <th scope="col" className={th}>Pair</th>
                <th scope="col" className={th}>Ratio</th>
                <th scope="col" className={th}>Minimum</th>
                <th scope="col" className={th}>Result</th>
              </tr>
            </thead>
            <tbody>
              {entry.checks.map((c) => (
                <tr key={`${c.fg}-${c.bg}-${c.min}`} className="border-t border-line">
                  <th scope="row" className={`${td} text-left font-mono font-normal text-ink`}>{c.fg} on {c.bg}</th>
                  <td className={`${td} text-ink-2`}>{c.ratio}:1</td>
                  <td className={`${td} text-ink-2`}>{c.min}:1</td>
                  <td className={`${td} text-ink`}>{c.ratio >= c.min ? "Pass" : "Fail"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div>
            <h4 className="text-sm font-semibold text-ink">Deviations</h4>
            {deviations.length ? (
              <ul className="mt-1 grid gap-1 text-sm text-ink-2">
                {deviations.map((d) => (
                  <li key={d.token}>
                    <code className="font-mono text-ink">{d.token}</code>: <code className="font-mono">{d.upstream}</code> → <code className="font-mono">{d.value}</code>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-2">No deviations</p>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-ink-2">No token data.</p>
      )}
    </details>
  );
}

function Themes() {
  const nord = families.find((f) => f.id === "nord")?.modes.light.find((p) => p.derived)?.derived;
  return (
    <main className="grid max-w-4xl gap-8 bg-page p-6 text-ink">
      <header className="grid gap-2">
        <h1 className="text-2xl font-semibold">Themes</h1>
        <p className="text-ink-2">Themes are product token sets: each family maps an upstream palette onto the semantic tokens, and the panel can offer them to end users later. In the toolbar, Theme picks the family, Mode picks light or dark, and Variant appears only for families with several palettes in the chosen mode.</p>
        <p className="text-ink-2">Every palette passes WCAG AA for text. When an upstream text color failed, only its lightness was moved (the hue is kept) and the change is listed as a deviation below.</p>
        {nord ? <p className="text-ink-2">Nord has no official light theme, so its light palette is derived. {nord}</p> : null}
      </header>
      {families.map((family) => (
        <section key={family.id} className="grid gap-3">
          <h2 className="text-lg font-semibold">{family.name}</h2>
          <p className="text-sm text-ink-2">
            License: {family.license}. Upstream source: <code className="font-mono">{family.source}</code>
          </p>
          {modes.flatMap((mode) =>
            family.modes[mode].map((palette, index) => (
              <PaletteDetails key={`${mode}/${palette.id}`} family={family} mode={mode} palette={palette} index={index} />
            )),
          )}
        </section>
      ))}
    </main>
  );
}

const meta = {
  title: "00 Foundations/Themes",
  component: Themes,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Every theme family with its license and upstream source, a token table per palette, its WCAG AA results, the documented deviations from upstream and the derived palettes. Data comes from src/styles/themes/themes.json and tokens.json.",
      },
    },
  },
} satisfies Meta<typeof Themes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllThemes: Story = {};
