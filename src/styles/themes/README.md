# Themes and brand layers

Tokens sit in two layers of the CSS cascade, declared once in `src/styles/globals.css`:

```css
@layer fw-theme, fw-brand;
```

(Named `fw-*` so they never collide with Tailwind's own `theme`, `base`, `components` and `utilities` layers.)

1. **`fw-theme`**: `tokens.css` (theme-independent tokens) and one file per theme family in this folder.
2. **`fw-brand`**: `brand.css`, above every theme.

## Theme and mode

Theme and mode are two independent choices, written as attributes on `<html>`:

| Attribute | Values | Absent |
| --- | --- | --- |
| `data-theme` | the theme family id from `themes.json` (`flexweb`, …) | `flexweb` |
| `data-mode` | `light` or `dark` | "System": follows `prefers-color-scheme` |
| `data-variant` | a palette id, only for a family with several palettes in the current mode | the mode's default palette |

Every family defines one light palette and one default dark palette; some add variants for a mode (for example
Catppuccin dark: Mocha by default, Frappé and Macchiato as variants). A family with no official palette for a mode gets
a derived one, documented in `00 Foundations`. This PR ships only the Flexweb family (light and dark, no variants); the
other families come in issue #2 with this model.

## Add a theme family (issue #2: only token sets)

1. Create `src/styles/themes/<family>.css` with one block per palette that defines **every semantic color token**
   (copy `flexweb.css`; the accent is declared as `--theme-accent` and `--theme-accent-ink`) and `color-scheme`:

   | Palette | Selector |
   | --- | --- |
   | Default light | `:root[data-theme="<family>"]` |
   | Default dark | `:root[data-theme="<family>"][data-mode="dark"]` |
   | System, dark OS (copy of the default dark) | `@media (prefers-color-scheme: dark) { :root[data-theme="<family>"]:not([data-mode]) }` |
   | Variant | `:root[data-theme="<family>"][data-mode="<mode>"][data-variant="<palette>"]` |

2. Add the family to `themes.json`:

   ```json
   { "id": "<family>", "name": "<Toolbar name>", "file": "<family>.css",
     "modes": { "light": [{ "id": "<palette>", "name": "<Name>" }], "dark": [{ "id": "<palette>", "name": "<Name>" }, …] } }
   ```

   The first palette of each mode is the default; any other one is a variant (`data-variant`).
3. Add `@import "./<family>.css";` to `index.css`.

Nothing else changes for the tokens. The toolbar (`.storybook/preview.tsx`: **Theme** lists the families, **Mode** is
Light/Dark), the `dark:` variant (`data-mode="dark"`), the contrast test (every palette: same token names as Flexweb
Light, every text and UI pair at WCAG AA, the system block equal to the default dark) and the a11y run
(`scripts/a11y.mjs`: every family in light and dark) all read `themes.json`. The first family with variants also adds
the **Variant** toolbar control, shown only for that family and listing only the current mode's variants, and extends
the a11y run to them.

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
