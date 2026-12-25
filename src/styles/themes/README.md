# Themes and brand layers

Tokens sit in two layers of the CSS cascade, declared once in `src/styles/globals.css`:

```css
@layer fw-theme, fw-brand;
```

(Named `fw-*` so they never collide with Tailwind's own `theme`, `base`, `components` and `utilities` layers.)

1. **`fw-theme`**: `tokens.css` (theme-independent tokens) and one file per theme family in this folder.
2. **`fw-brand`**: `brand.css`, above every theme.

## Accessibility modes

A third layer, `fw-modes` (`src/styles/modes.css`, imported last in `globals.css`), sits above theme and brand. Attributes
on `<html>`, all absent by default:

| Attribute | Values | Effect |
| --- | --- | --- |
| `dir` | `ltr`, `rtl` | Text direction |
| `data-text-size` | `125`, `200` | Root font size 125 % / 200 % |
| `data-motion` | `reduce` | Forces the `prefers-reduced-motion` behavior |
| `data-density` | `compact` | Smaller `--space` (comfortable is the default) |
| `data-forced-colors` | `active` | Emulates `forced-colors: active`: every color token becomes a CSS system color |

Real forced colors are checked in Chrome DevTools > Rendering > Emulate CSS media feature forced-colors.

## Theme and mode

Theme and mode are two independent choices, written as attributes on `<html>`:

| Attribute | Values | Absent |
| --- | --- | --- |
| `data-theme` | the theme family id from `themes.json` (`flexweb`, …) | `flexweb` |
| `data-mode` | `light` or `dark` | "System": follows `prefers-color-scheme` |
| `data-variant` | a palette id, only for a family with several palettes in the current mode | the mode's default palette |

Every family defines one light palette and one default dark palette; some add variants for a mode (for example
Catppuccin dark: Mocha by default, Frappé and Macchiato as variants). A family with no official palette for a mode gets
a derived one (today only Nord light, from Snow Storm), documented in `00 Foundations/Themes`.

| Family | Light | Dark (default) | Other variants | License |
| --- | --- | --- | --- | --- |
| Flexweb | Light | Dark | none | MIT |
| Catppuccin | Latte | Mocha | Frappé, Macchiato | MIT |
| Nord | Snow Storm (derived) | Polar Night | none | MIT |
| Dracula | Alucard | Dracula | none | MIT |
| Tokyo Night | Day | Night | Storm, Moon | Apache-2.0 / MIT |
| Rosé Pine | Dawn | Main | Moon | MIT |
| Gruvbox | Medium | Medium | Hard, Soft (each mode) | MIT |
| Solarized | Light | Dark | none | MIT |
| One | Light | Dark | none | MIT |
| Kanagawa | Lotus | Wave | Dragon | MIT |
| Everforest | Light | Dark | none | MIT |
| GitHub | Light | Dark | Light high contrast; Dimmed, Dark high contrast | MIT |

Tokyo Night's Day and Moon come from `folke/tokyonight.nvim` (Apache-2.0); Night and Storm also exist in
`enkia/tokyo-night-vscode-theme` (MIT). Both licenses allow redistribution in this MIT package. The copyright notices and license texts each upstream license requires are in
[`THIRD_PARTY_NOTICES.md`](../../../THIRD_PARTY_NOTICES.md); add an entry there with every new family (`npm test` checks it).

## Families are generated

Flexweb (`flexweb.css`) is written by hand. Every other family is **generated** from its upstream palette:

| File | Role |
| --- | --- |
| `scripts/themes/sources.mjs` | Upstream hex colors per palette, mapped onto semantic roles (page, canvas, surface, inset, line, ink, ink2, ink3, accent, ok, bad, warn), plus license and source. Edit this. |
| `scripts/themes/derive.mjs` | Roles to the full token set: blends for hover, field and the soft status backgrounds; text tokens that miss WCAG AA move in lightness only (hue kept) until they pass, and each move is recorded as a deviation. |
| `scripts/build-themes.mjs` | Writes `<family>.css`, `themes.json` (registry, with `derived` notes and `deviations`), `index.css` and `tokens.json` (every palette's tokens and contrast ratios, read by `00 Foundations/Themes`). |

Run `node scripts/build-themes.mjs` after editing a source; `npm test` fails if a generated file is stale.

Each generated CSS file has one block per palette, with these selectors:

| Palette | Selector |
| --- | --- |
| Default light | `:root[data-theme="<family>"]` |
| Default dark | `:root[data-theme="<family>"][data-mode="dark"]` |
| System, dark OS (copy of the default dark) | `@media (prefers-color-scheme: dark) { :root[data-theme="<family>"]:not([data-mode]) }` |
| Variant | `:root[data-theme="<family>"][data-mode="<mode>"][data-variant="<palette>"]` |

A variant needs `data-mode`; "System" (no `data-mode`) always gets the mode's default palette.

## Add a theme family

1. Add the family to `scripts/themes/sources.mjs` (license verified, upstream source URL) and its notice to
   `THIRD_PARTY_NOTICES.md`. The first palette of each
   mode is the default; any other one is a variant (`data-variant`).
2. Run `node scripts/build-themes.mjs`.
3. Add its id to the `a11y` matrix in `.github/workflows/ci.yml` (`npm test` checks the list).

The toolbar (`.storybook/preview.tsx` and `.storybook/manager.tsx`: **Theme** lists the families, **Mode** is
Light/Dark, **Variant** appears only for a family with several palettes in the current mode), the `dark:` variant
(`data-mode="dark"`), the contrast test (every palette: same token names as Flexweb Light, every text and UI pair at
WCAG AA, the system block equal to the default dark) and the a11y run (`scripts/a11y.mjs`: every story in every
palette) all read `themes.json`.

## Brand layer

A company brand may override **only** `--accent` and `--accent-ink`, plus a logo hook. The host opts in with
`data-brand` on `<html>` and sets the inputs (inline style or its own stylesheet):

| Input | Meaning |
| --- | --- |
| `--brand-accent` | Decorative brand tone (replaces `--accent`) |
| `--brand-accent-ink-light` | Accent text and fill color in light mode (replaces `--accent-ink`) |
| `--brand-accent-ink-dark` | Same, in dark mode (`data-mode="dark"`, or no `data-mode` on a dark OS) |
| `--brand-logo` | `url(...)` of the logo; a hook, no component reads it yet |

A missing input falls back to the active theme's value, so a brand can set only `--brand-accent`. The brand owner must
supply ink colors with AA contrast. `scripts/contrast.test.mjs` fails if `brand.css` declares anything besides
`--accent` and `--accent-ink`.
