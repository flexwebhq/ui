# 1 — Storybook with Atomic Design: foundations and first atoms

GitHub: flexwebhq/ui#1 · Linear: FLX-63 · Branch: `feat/1-storybook-foundations` · Worktree: `/data/Projects/flexwebhq/ui-worktrees/1-storybook-foundations`.
Repo conventions: `AGENTS.md` (already committed on this branch). Read until `## Log`.

## Specs

S1. Issue #1 body, verbatim (it is the spec):

Linear: FLX-63

## Why

The owner rejected the static HTML mockups of the admin panel. From now on the UI is built in order: a Storybook from day one, following the **Atomic Design** structure and fundamentals used in WooWagers (https://storybook.woowagers.com/).

Decision (owner, 2026-12-12): components are **React + shadcn/ui** with **shared CSS tokens**; Web Components are only the wrapper/mount boundary for islands and third-party apps (later issue).

## Scope of this first PR

1. **Storybook setup**: Storybook 10 (`@storybook/react-vite`), React 19, TypeScript, Tailwind v4, shadcn/ui, Lucide icons. Addons: `addon-a11y`, `addon-docs`, `addon-themes`.
   - Toolbar: theme **light and dark (always both)** via a data attribute, locale `es` / `en`. Every story works in both themes.
   - Sidebar levels, numbered like WooWagers: `00 Foundations`, `01 Atoms`, `02 Molecules`, `03 Organisms`, `04 Templates`, `05 Pages` (only the levels that have content appear).
   - Each component documented individually: `tags: ["autodocs"]` and `parameters.docs.description.component`. No combined overview pages.
2. **00 Foundations**: Colors, Typography, Spacing, Guidelines.
   - Tokens as CSS custom properties, the single source for the panel and for sites. Tones taken from beautifului.dev (table in the brief below), plus `accent-ink` (`oklch(50% .2 255)` in light, equal to `accent` in dark), because `accent` alone fails WCAG AA as text in light (3.46:1).
3. **01 Atoms** (first set): Button, IconButton, Icon, Badge, Input, Text, Heading.
4. **CI** on GitHub-hosted runners (public repo, never self-hosted): lint, typecheck, `build-storybook`, and a11y checks of the stories.
5. **Preview**: `Dockerfile.storybook` (static build served by nginx), ready for the alebak727 Dokploy. Proposed domain: `sb-flexweb-ui.alebak.dev`.

## Reference

- WooWagers Storybook setup to mirror: `/data/Projects/alebak/woowagers/web/.storybook/`, `web/components/{atoms,molecules,organisms,templates,pages}`, `web/STORYBOOK-DOKPLOY.md` (on alebak727).
- Design brief and tokens: `/data/Projects/flexwebhq/odd/flexweb-reorg/panel-brief-v2.md`. Contrast notes: `/data/Projects/flexwebhq/design/system.md`.

## Out of scope

- Molecules and organisms (rail, sidebar, bottom bar, agent panel): next PRs.
- The panel SPA app itself.
- Web Components wrappers.
- React Bits: its license (MIT + Commons Clause) forbids redistributing its components, so it never goes into this distributable MIT package.

## Done when

- `storybook dev` and `build-storybook` work.
- Every story passes a11y in light and dark.
- CI is green.
- The preview is deployed on the alebak727 Dokploy and its URL is posted on the PR.

S2. Light and dark: every story renders and passes the a11y check in **both** modes of every registered theme family
(today `flexweb` × `light`/`dark`); CI must check both, not only the default.

S3. Contrast: tokens from `/data/Projects/flexwebhq/odd/flexweb-reorg/panel-brief-v2.md`; contrast notes in `/data/Projects/flexwebhq/design/system.md`. Text tokens meet WCAG AA in both themes; verify ink-2/ink-3 and use `accent-ink` for accent text.

S4. `STORYBOOK-DOKPLOY.md` documents how to run Storybook locally and how the alebak727 Dokploy app is configured (mirror WooWagers `web/STORYBOOK-DOKPLOY.md`). The coordinator creates the Dokploy app itself; the hilo only delivers a working `Dockerfile.storybook` (verify it builds and serves locally with `hilo run -- docker build -f Dockerfile.storybook .`).

S5. Viewports in the Storybook toolbar, with rotation (landscape), grouped exactly as the owner listed in L2:
Mobile iPhone SE 375×667, iPhone 15 393×852, iPhone 15 Pro Max 430×932, Pixel 8 412×915, Galaxy S24 360×780;
Tablet iPad Mini 768×1024, iPad Air 820×1180, iPad Pro 12.9" 1024×1366, Galaxy Tab S9 800×1280;
Desktop 1280×800, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440.

S6. "The `es` / `en` toolbar locale is for **component content only**. Translating the Storybook UI or docs is out of
scope; docs stay in English." (Foundations pages and every docs text are English only; component demo copy keeps es/en.)

S7. "Design the theme switcher and the tokens so that #2 only adds token sets." Theme families and toolbar extras of #2
are NOT implemented here.

S8. Theme and mode are separate (L9, owner comment on PR #3 and issue #2). "The toolbar must not offer "Flexweb Light
Theme" and "Flexweb Dark Theme" as two themes. It offers two independent controls:" **Theme** (the family) and **Mode**
(Light / Dark). "**Tokens:** `data-theme="<family>"` + `data-mode="light|dark"` (+ `data-variant` when set). Brand
tokens (logo, accent) stay layered on top." "Families with several palettes in one mode: a third control, **Variant**,
appears only for them and only lists that mode's variants." "#1 / PR #3 only needs the Flexweb family: replace the two
theme entries with the Mode control (Light/Dark) and keep the Theme control ready for #2." Applies to tokens, theme
registry, decorator/toolbar, contrast and a11y (every story in flexweb × light/dark), and docs (themes README,
STORYBOOK-DOKPLOY.md, AGENTS.md if it mentions data-theme). The other families of #2 are NOT added here.

## Tasks

- [x] T1 (S1, S3) Tooling: package.json, TS, Tailwind v4, shadcn/ui, Storybook 10 config (themes by `data-theme`, locale es/en), tokens file, lint. Commit 3195e74.
- [x] T2 (S1, S3) 00 Foundations stories: Colors, Typography, Spacing, Guidelines. Commit 76b6544.
- [x] T3 (S1, S2) 01 Atoms: Button, IconButton, Icon, Badge, Input, Text, Heading, each with its own autodocs page. Commit e6a973d.
- [x] T4 (S1, S2) CI workflow (GitHub-hosted): lint, typecheck, build-storybook, a11y of every story in light and dark. Commit 1481687.
- [x] T5 (S4) Dockerfile.storybook + STORYBOOK-DOKPLOY.md + README update. Commit c51b861.
- [x] T7 (S5, S6, S7) Owner addendum: viewports with rotation, English-only docs, theme registry so #2 only adds token sets; brand layer (L3). Commit 18e5166.
- [x] T6 PR (`Closes #1`, `Linear: FLX-63`), CI green. No merge. PR #3.
- [x] T8 (S2, S7, S8) Split theme (family, `data-theme`) and mode (`data-mode`): tokens, registry, toolbar, contrast, a11y, docs. CI green, push.
- [x] T9 (L11) Review flow: AGENTS.md (fixed Storybook from main, per-PR review over Tailscale), STORYBOOK-DOKPLOY.md, PR body URL; serve PR #3 on :6101. Commit a084234.

## Log

- L1 (coordinator, 2026-12-12): AGENTS.md bootstrapped as the first commit of this branch. Preview domain proposed: `sb-flexweb-ui.alebak.dev`. Coordinator handles Dokploy app and `main` protection after CI exists.
- L2 (owner, issue #1 comment, 2026-12-12), verbatim:

  Scope addendum (owner, 2026-12-12)

  **Viewports in the toolbar**, with rotation (landscape). Include them in this PR:

  | Group | Viewports |
  | --- | --- |
  | Mobile | iPhone SE 375×667 · iPhone 15 393×852 · iPhone 15 Pro Max 430×932 · Pixel 8 412×915 · Galaxy S24 360×780 |
  | Tablet | iPad Mini 768×1024 · iPad Air 820×1180 · iPad Pro 12.9" 1024×1366 · Galaxy Tab S9 800×1280 |
  | Desktop | 1280×800 · 1366×768 · 1440×900 · 1536×864 · 1920×1080 · 2560×1440 |

  Other notes:

  - The `es` / `en` toolbar locale is for **component content only**. Translating the Storybook UI or docs is out of scope; docs stay in English.
  - Theme families (Catppuccin, Nord, Dracula, Tokyo Night…) and the toolbar extras (RTL, text size, reduced motion, density, color vision, forced colors) are in #2. Design the theme switcher and the tokens so that #2 only adds token sets.

- L3 (owner via coordinator, 2026-12-12), verbatim:

  Nota de diseño (sin cambio de alcance de #1): el owner decidió un solo workspace (panel y portal en una única SPA; la empresa define marca: logo, nombre y accent opcional; cada usuario elige un tema de producto). Estructurá los tokens en dos capas: tokens de tema (los de este PR, y las familias de #2) y una capa de marca encima que pueda sobrescribir solo accent/accent-ink (y logo). No implementes la UI de marca; solo que la cascada de CSS lo permita y documentalo en Foundations/Guidelines.
- L4 (hilo, 2026-12-12): Stack pinned to Storybook 10.6.10 (11.x exists; spec says 10), TypeScript 6.0 (typescript-eslint
  does not support 7 yet), ESLint 10. Theme-independent tokens use names outside Tailwind's namespaces (`--size-*`,
  `--corner-*`, `--font-ui`, `--font-code`) so `@theme inline` can point at them without a cycle.
- L5 (hilo, 2026-12-12): Evidence. `npm test` 57 contrast checks pass (light + dark); a mutation of light `accent-ink`
  to raw `accent` fails 5 of them. `scripts/a11y.mjs` (axe-core WCAG 2.2 A/AA, Playwright): 37 stories x light/dark x
  es/en = 148 passed; injected light-only (Text accent -> raw accent) and dark-only (Badge `dark:text-line`) violations
  were both caught (exit 1). alebak727 lacks Chromium system libs, so a11y runs locally in
  `mcr.microsoft.com/playwright:v1.66.0-noble`; CI installs Chromium with `--with-deps`. `storybook dev --smoke-test`
  passes. `docker build -f Dockerfile.storybook .` builds; the container serves `/`, `/index.json` (48 entries: 37
  stories + 11 docs, levels 00 and 01) and `/iframe.html` with 200.
- L6 (hilo, 2026-12-12): Slice size: ~2,070 authored lines in 5 work-unit commits (tooling, foundations, atoms, CI,
  preview), one PR as the issue asks; each commit is reviewable alone.
- L7 (hilo, 2026-12-12): T7 evidence, commit 18e5166. S5: 15 viewports (Mobile/Tablet/Desktop, `type` set) in
  `.storybook/preview.tsx`; rotation is the built-in toolbar button (`viewport.isRotated` global in Storybook 10). S6:
  the 4 foundations stories are English only, toolbar renamed "Content". S7: `src/styles/themes/` (`themes.json`,
  `flexweb.css`, `index.css`, `README.md`); the accent is declared as `--theme-accent*` and mapped to `--accent*` in
  `tokens.css`; the toolbar, `data-scheme`, the `dark:` variant, `npm test` and `scripts/a11y.mjs` read the registry.
  Because a second theme family would break it, the `prefers-color-scheme` fallback selector is
  `:root:not([data-theme])` (was `:not([data-theme="light"])`; same behavior for Flexweb). L3: layers `fw-theme` /
  `fw-brand` (not Tailwind's names); `brand.css` overrides only `--accent`/`--accent-ink` under `data-brand`, inputs
  `--brand-accent`, `--brand-accent-ink-light|dark`, `--brand-logo` hook; documented in Guidelines,
  `themes/README.md`, STORYBOOK-DOKPLOY.md. Checks: lint and typecheck clean; `npm test` 60/60 pass (registry-driven;
  mutating light accent-ink to raw accent fails 5, adding `--ink` to brand.css fails the brand test; both restored);
  `build-storybook` ok (layer order fw-theme, fw-brand verified in the output CSS); a11y 37 stories x 2 themes x 2
  languages = 148 passed, 0 failed; `storybook dev --smoke-test` passes. In the built Storybook (Playwright), with
  `data-brand` and inputs set: dark gives the brand accent and `--brand-accent-ink-dark`, light gives
  `--brand-accent-ink-light`, a missing ink input falls back to the theme's, and `--ink` stays untouched. Note:
  `.github/workflows/ci.yml` shows unrelated uncommitted action-version bumps from outside this work; left out.
- L8 (hilo, 2026-12-12): T6 evidence. PR https://github.com/flexwebhq/ui/pull/3 open, mergeable, both CI jobs green
  (lint/typecheck/tests; Storybook build + a11y light and dark) on a49eb24. Preview https://sb-flexweb-ui.alebak.dev
  live: `/`, `/index.json` (48 entries, levels 00 and 01) and `/iframe.html` return 200, viewports present in the
  build; URL posted in the PR body. Waiting for owner review and merge authorization.
- L9 (coordinator, hilo mail 2026-12-12 20:56), verbatim:

  Coordinador: feedback del owner sobre el Storybook del PR #3. Tema y modo son cosas separadas: el toolbar tiene Theme (familia) + Mode (Light/Dark), no 'Flexweb Light Theme / Flexweb Dark Theme'. Cambiá el PR #3 a data-theme (familia) + data-mode (light|dark): tokens, registro de temas, decorator/toolbar, contraste y a11y (cada historia en flexweb × light/dark), docs (README de themes, STORYBOOK-DOKPLOY.md, AGENTS.md si menciona data-theme). El modelo completo, con la tabla por familia light/dark/variantes, está en los comentarios del PR #3 y del issue #2 (gh pr view 3 --comments; gh issue view 2 --comments): leelos y dejá la estructura lista para eso, pero NO agregues las familias de #2 en este PR. Registralo verbatim como nueva entrada en ## Log. Mismo cierre: CI en verde, push (el preview se redespliega solo), reportá en hasta 5 líneas con hilo ask. Hablame siempre en español.
- L10 (hilo, 2026-12-12): T8 evidence. `themes.json` lists families (`{ id, name, file, modes: { light: [...],
  dark: [...] } }`, first palette of a mode = default, others = `data-variant`). `flexweb.css` selectors: light
  `:root, :root[data-theme="flexweb"]`; dark `[data-theme="flexweb"][data-mode="dark"]` (also without `data-theme`);
  System (no `data-mode`) follows `prefers-color-scheme`. `brand.css` and the `dark:` variant read `data-mode`;
  `data-scheme` is gone. Toolbar: custom globals **Theme** (families from the registry) and **Mode** (Light/Dark); the
  decorator writes `data-theme`/`data-mode` and clears `data-variant`; `withThemeByDataAttribute` dropped
  (`addon-themes` stays registered, as S1 lists it). The Variant control and variant a11y runs come with the first
  family that has variants (#2); no #2 family added. RED: 7 of 61 contrast tests failed against the old registry;
  GREEN 61/61. Mutations: changing dark `--ink` fails 6 tests, drifting the System dark block fails 1; both restored.
  lint and typecheck clean; `build-storybook` ok; a11y 37 stories × 1 theme × 2 modes × 2 languages = 148 passed, 0
  failed. Built Storybook (Playwright): toolbar shows "Theme: Flexweb" and "Mode: Light" and no addon-themes tool;
  with a dark OS, no attributes / `data-theme` only / `data-mode="dark"` give the dark `--page`, and
  `data-mode="light"` gives light. Docs updated: themes README, STORYBOOK-DOKPLOY.md, AGENTS.md, README.md,
  Foundations Guidelines and Colors.

- L11 (coordinator, hilo mail 2026-12-12 21:43), verbatim:

  Coordinador: decisión del owner (regístrala verbatim como nueva entrada en ## Log): 'NO per-PR previews for now. Instead, ONE fixed Storybook built from main on the alebak727 Dokploy: domain sb-flexweb-ui.alebak.dev, Dockerfile.storybook (static, nginx), auto-deploy on push to main, no secrets, no data, never Ximware. Review flow per PR: the hilo serves its branch's Storybook over Tailscale and gives the owner that URL plus the PR number. Small PRs (~400 lines), parallel hilos for independent issues within capacity. Record this in the repo AGENTS.md (deployment + review flow).' Hacé en el PR #3: (1) AGENTS.md: sección Environments/Review flow con eso; convención de revisión: el hilo construye su rama (npm run build-storybook) y la sirve estática en la IP de Tailscale de alebak727 (100.88.167.115, host albk-vm-cap-ash-01.tailfba4bc.ts.net) en el puerto 6100+<issue> (issue 1 → 6101), por ejemplo npx http-server storybook-static -a 100.88.167.115 -p 6101 en background, nunca en 0.0.0.0; el PR body lleva esa URL; al cerrar el PR se apaga. (2) STORYBOOK-DOKPLOY.md: app fija desde main con auto-deploy, sin previews por PR. (3) PR body: reemplazá la URL de preview por la de Tailscale y servila ahora para el PR #3. Commit chico, CI verde, push, reportá en hasta 3 líneas con hilo ask. Hablame siempre en español.
- L12 (hilo, 2026-12-12): T9 evidence, commit a084234. AGENTS.md (Environments + Review flow with the owner's decision
  verbatim), STORYBOOK-DOKPLOY.md (fixed app from `main`, no per-PR previews, Tailscale review), README.md, PR #3 body
  (Review URL). Branch built and served detached (`setsid`, PID in `/tmp/sb-pr3-6101.pid`) with `http-server` on
  `100.88.167.115:6101` only; `/`, `/index.json`, `/iframe.html` 200 via `albk-vm-cap-ash-01.tailfba4bc.ts.net:6101`,
  `127.0.0.1:6101` refuses. CI green on a084234 (both jobs). RDD assess of eedc1db..a084234: medium, not due
  (under_budget). Stop the server when the PR closes.
