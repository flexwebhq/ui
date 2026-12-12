# Themes and brand layers

Tokens sit in two layers of the CSS cascade, declared once in `src/styles/globals.css`:

```css
@layer fw-theme, fw-brand;
```

(Named `fw-*` so they never collide with Tailwind's own `theme`, `base`, `components` and `utilities` layers.)

1. **`fw-theme`**: `tokens.css` (theme-independent tokens) and every theme file in this folder.
2. **`fw-brand`**: `brand.css`, above every theme.

## Add a theme (issue #2: only token sets)

1. Create `src/styles/themes/<name>.css` with a `[data-theme="<id>"]` block per variant that defines **every semantic
   color token** (copy `flexweb.css`; the accent is declared as `--theme-accent` and `--theme-accent-ink`) and
   `color-scheme`. Dark variants may repeat the block in `@media (prefers-color-scheme: dark)` for
   `:root:not([data-theme])` only if they are the default dark theme.
2. Add one entry per variant to `themes.json`: `{ "id", "family", "variant", "scheme": "light" | "dark", "file" }`.
   The id is the `data-theme` value.
3. Add `@import "./<name>.css";` to `index.css`.

Nothing else changes. The toolbar (`.storybook/preview.tsx`), `data-scheme` and the `dark:` variant, the contrast test
(same token names as Flexweb Light, every text and UI pair at WCAG AA) and the a11y run (`scripts/a11y.mjs`) all read
`themes.json`.

## Brand layer

A company brand may override **only** `--accent` and `--accent-ink`, plus a logo hook. The host opts in with
`data-brand` on `<html>` and sets the inputs (inline style or its own stylesheet):

| Input | Meaning |
| --- | --- |
| `--brand-accent` | Decorative brand tone (replaces `--accent`) |
| `--brand-accent-ink-light` | Accent text and fill color for light themes (replaces `--accent-ink`) |
| `--brand-accent-ink-dark` | Same, for dark themes (chosen through `data-scheme`) |
| `--brand-logo` | `url(...)` of the logo; a hook, no component reads it yet |

A missing input falls back to the active theme's value, so a brand can set only `--brand-accent`. The brand owner must
supply ink colors with AA contrast. `scripts/contrast.test.mjs` fails if `brand.css` declares anything besides
`--accent` and `--accent-ink`.
