# 2 — Theme families and accessibility toolbar modes

GitHub: flexwebhq/ui#2 · Branch: `feat/2-theme-families` · Worktree: `/data/Projects/flexwebhq/ui-worktrees/2-theme-families`.
Builds on #1 (merged in PR #3): theme registry `src/styles/themes/`, `data-theme` (family) + `data-mode` (light|dark) + `data-variant`, brand layer. Repo rules: `AGENTS.md` (review flow over Tailscale, port 6102 for this issue). Read until `## Log`.

## Specs

S1. Issue #2, verbatim (body and comments):

Title: Add popular theme families and accessibility toolbar modes to Storybook

Linear: FLX-63
Depends on: #1

## Why

The owner wants to see every component in many popular color themes, and to check accessibility and layout conditions from the Storybook toolbar. Themes are **product themes**: each one is a token set of the design system, so the panel can offer them to end users later without rework. Storybook only previews them.

## Scope

### 1. Theme families, all variants

Each theme maps onto our semantic tokens (page, canvas, surface, inset, ink, ink-2, ink-3, line, accent, accent-ink, ok, bad, warn…), never onto loose colors. Every variant must pass WCAG AA for text. When an upstream palette fails AA (for example the comment greys of Dracula or Nord), adjust only the text tokens and document the deviation, as with `accent-ink`.

| Family | Variants |
| --- | --- |
| Flexweb (default) | Light, Dark |
| Catppuccin | Latte, Frappé, Macchiato, Mocha |
| Nord | Dark (Polar Night); Light derived from Snow Storm (Nord has no official light theme) |
| Dracula | Dracula, Alucard |
| Tokyo Night | Night, Storm, Moon, Day |
| Rosé Pine | Main, Moon, Dawn |
| Gruvbox | Dark and Light, each hard / medium / soft |
| Solarized | Light, Dark |
| One | Dark, Light |
| Kanagawa | Wave, Dragon, Lotus |
| Everforest | Dark, Light |
| GitHub | Light, Dark, Dimmed, plus the high-contrast variants |

- Verify each palette's license before adding it. All are believed to be MIT; record the license and upstream source in `00 Foundations/Themes`.
- The toolbar picks a family and a variant.
- `00 Foundations/Themes` shows every theme with its token table and AA results.

### 2. Toolbar extras

1. **Direction:** LTR / RTL.
2. **Text size:** 100 % / 125 % / 200 % (WCAG 1.4.4).
3. **Reduced motion:** on / off. Forces the `prefers-reduced-motion` behavior.
4. **Density:** comfortable / compact. Token-driven spacing.
5. **Color vision:** enable the a11y addon's vision simulator (deficiencies).
6. **Forced colors / high contrast:** a mode that emulates `forced-colors: active`.

### 3. CI

- a11y runs on Flexweb Light and Dark for every story.
- Every other theme variant runs at least once on the Foundations/Themes contrast checks.
- Keep the run time reasonable. Document the matrix.

## Out of scope

- The panel's user-facing theme picker (a later panel issue).
- Translating the Storybook UI or docs. Discarded by the owner; the `es` / `en` toolbar locale stays for component content.

## Done when

- All families and variants are selectable.
- The extras work on every story.
- Contrast checks pass.
- CI is green.
- The preview is updated.


### Comments
- alebak (2026-12-12T20:55:26Z):

Owner feedback (2026-12-12): theme and mode are two separate choices.

The toolbar must not offer "Flexweb Light Theme" and "Flexweb Dark Theme" as two themes. It offers two independent controls:

- **Theme:** the family (Flexweb, Catppuccin, Nord, Dracula, Tokyo Night…).
- **Mode:** Light / Dark (the product also offers System, which follows `prefers-color-scheme`).

Each family defines one light palette and one default dark palette:

| Family | Light | Dark (default) | Other dark variants |
| --- | --- | --- | --- |
| Flexweb | Light | Dark | none |
| Catppuccin | Latte | Mocha | Frappé, Macchiato |
| Nord | derived from Snow Storm (no official light) | Polar Night | none |
| Dracula | Alucard | Dracula | none |
| Tokyo Night | Day | Night | Storm, Moon |
| Rosé Pine | Dawn | Main | Moon |
| Gruvbox | Light (medium) | Dark (medium) | hard / soft for each mode |
| Solarized | Light | Dark | none |
| One | Light | Dark | none |
| Kanagawa | Lotus | Wave | Dragon |
| Everforest | Light | Dark | none |
| GitHub | Light | Dark | Dimmed, high contrast |

- **Families with several palettes in one mode:** a third control, **Variant**, appears only for them and only lists that mode's variants. Default = the palette in the table.
- **Families with no official palette for a mode:** they get a derived one, documented in `00 Foundations/Themes` (today only Nord light).
- **Tokens:** `data-theme="<family>"` + `data-mode="light|dark"` (+ `data-variant` when set). Brand tokens (logo, accent) stay layered on top.

#1 / PR #3 only needs the Flexweb family: replace the two theme entries with the Mode control (Light/Dark) and keep the Theme control ready for #2. #2 adds the other families with this model.

S2. Owner feedback on theme vs mode (PR #3 comment, verbatim):

Owner feedback (2026-12-12): theme and mode are two separate choices.

The toolbar must not offer "Flexweb Light Theme" and "Flexweb Dark Theme" as two themes. It offers two independent controls:

- **Theme:** the family (Flexweb, Catppuccin, Nord, Dracula, Tokyo Night…).
- **Mode:** Light / Dark (the product also offers System, which follows `prefers-color-scheme`).

Each family defines one light palette and one default dark palette:

| Family | Light | Dark (default) | Other dark variants |
| --- | --- | --- | --- |
| Flexweb | Light | Dark | none |
| Catppuccin | Latte | Mocha | Frappé, Macchiato |
| Nord | derived from Snow Storm (no official light) | Polar Night | none |
| Dracula | Alucard | Dracula | none |
| Tokyo Night | Day | Night | Storm, Moon |
| Rosé Pine | Dawn | Main | Moon |
| Gruvbox | Light (medium) | Dark (medium) | hard / soft for each mode |
| Solarized | Light | Dark | none |
| One | Light | Dark | none |
| Kanagawa | Lotus | Wave | Dragon |
| Everforest | Light | Dark | none |
| GitHub | Light | Dark | Dimmed, high contrast |

- **Families with several palettes in one mode:** a third control, **Variant**, appears only for them and only lists that mode's variants. Default = the palette in the table.
- **Families with no official palette for a mode:** they get a derived one, documented in `00 Foundations/Themes` (today only Nord light).
- **Tokens:** `data-theme="<family>"` + `data-mode="light|dark"` (+ `data-variant` when set). Brand tokens (logo, accent) stay layered on top.

#1 / PR #3 only needs the Flexweb family: replace the two theme entries with the Mode control (Light/Dark) and keep the Theme control ready for #2. #2 adds the other families with this model.

S3. Every registered theme × mode × variant passes the token contrast test (WCAG AA) and every story passes a11y in each; CI must cover them (keep CI time reasonable; ask if the matrix gets too large, with a recommendation).

S4. Small PRs (~400 authored lines, lock files and generated token data aside): split into chained PRs if needed (e.g. families first, then toolbar modes), each with CI green and its Tailscale review URL.

## Tasks

- [x] T1 (S1–S3) Theme families with all their light/dark variants as token sets in the registry. PR #4 (20ecfe5).
- [x] T2 (S1, S3) Toolbar modes: RTL, text size, reduced motion, density, color vision, forced colors. PR #6 (f3a863e, 8957a82).
- [x] T3 (S3) CI/a11y coverage across the matrix. PR #4 (20ecfe5, 1a5e88c).
- [x] T4 (S4) PR(s) with `Closes #2`, Tailscale review URL in the body, no merge. PRs #4, #5 (6071123), #6; CI 15/15 each.

## Log

- L1 (coordinator, 2026-12-12): owner authorized merge of PR #3 and asked to start #2.
- L2 (hilo, 2026-12-12): RED first: registry/license/hex/warn tests failed (7). Design: families generated from upstream hex
  palettes (`scripts/themes/sources.mjs` -> `scripts/build-themes.mjs`); text tokens that miss AA move in OKLCH lightness
  only and are recorded as deviations; `warn`/`warn-bg` added to the token contract (issue lists `warn`). Licenses checked
  on GitHub: all MIT except folke/tokyonight.nvim (Apache-2.0; Night/Storm also MIT in enkia's theme). a11y: every story in
  every palette, one CI job per family in parallel (Flexweb also es/en). PR split: PR A families + Variant control + Themes
  page + CI matrix; PR B toolbar extras (chained on A).
- L3 (hilo, 2026-12-12): PRs #4 (families + CI matrix) and #5 (Variant + Themes page) green 14/14. Toolbar extras: URL globals
  arrive typed (`textSize:200` is a number), fixed in the decorator; a11y Flexweb + extras locally 190/190. Native review
  (RDD) START refused with `lens_context_budget_exceeded` for the whole chain (generated tokens.json); assess found no
  high-risk item, so no review is due.
- L4 (coordinator, 2026-12-12): add a 'CI gate' aggregator job for branch protection and THIRD_PARTY_NOTICES.md for the
  upstream palettes. Done in #4 (1a5e88c, ad45729), merged into #5/#6 (force push is blocked by the guard). All 11
  sources allow redistribution; Gruvbox ships no LICENSE (MIT declared in README/package.json; notice from the same
  author's gruvbox-community LICENSE.md); tokyonight.nvim is Apache-2.0 with no NOTICE (full text included). CI 15/15 on #4-#6.
- L5 (hilo, 2026-12-13): resumed after hibernation. PRs #4-#6 open, mergeable, CI 15/15, no review comments yet; review
  server still on `100.88.167.115:6102`. Waiting for owner review and merge authorization.
- L6 (coordinator, hilo mail 2026-12-13 20:02), verbatim:

  Coordinador, URGENTE (reporte del owner): el Storybook de revisión en :6102 (head 956b0d9 = PR #6) muestra la página de error del Manager: 'Something went wrong. The Storybook Manager UI encountered an error. This is usually caused by custom addon code or configuration.' Probable causa: el código de toolbar de #5/#6 (Variant / modos a11y) en .storybook/manager o globals del preview. Hacé: (1) reproducí en un navegador headless (imagen Playwright en docker como en STORYBOOK-DOKPLOY.md) y capturá el error de consola del manager; (2) arreglalo en el PR correcto de la cadena (y propagá a los siguientes); (3) agregá un check en CI que cargue el manager construido (index.html, no solo iframe.html) y falle con errores de consola o con esa página de error, dentro de CI gate; (4) verificá también si https://sb-flexweb-ui.alebak.dev (main) tiene el error y decímelo; (5) reconstruí storybook-static en este worktree con el head de #6. El server de :6102 lo levantó yo (PID en /tmp/sb-pr4-6102.pid, sirve storybook-static de tu worktree), así que solo con reconstruir alcanza; no lo reinicies vos. Reportá en hasta 5 líneas con hilo ask (causa, PR del fix, check nuevo, main sí/no). Hablame siempre en español.
- L7 (hilo, 2026-12-13): Cause: `ReferenceError: React is not defined` from `.storybook/manager.tsx` (Variant tool, PR #5,
  6071123); the manager bundle compiles JSX with the classic runtime. Fix 74c1844 on #5 (`import React`), merged into #6
  (2c54bf6). New `scripts/manager-check.mjs` (`npm run test:manager`) opens the built `index.html` in 5 toolbar states
  (default, Catppuccin light/dark/dark variant, all accessibility modes) and fails on page/console errors, the error page
  or a missing sidebar; CI job "Storybook manager loads", required by the CI gate. RED: the old #6 build failed 5/5;
  GREEN 5/5 on #5 and #6 builds and on :6102 after rebuilding `storybook-static`. Main
  (https://sb-flexweb-ui.alebak.dev): 5/5 ok, no manager.tsx there. lint, typecheck, `npm test` 1103/1103.
- L8 (hilo, 2026-12-16): CI green 16/16 on #5 (run 49157609221) and #6 (run 49157788904), new "Storybook manager loads"
  job included. RDD assess of 84283a0..HEAD: high (`shell_source` in ci.yml), review due; the native review run timed
  out (alebak727 overloaded), not retried. From now on heavy steps go through `hilo run --` (coordinator, 2026-12-16).
