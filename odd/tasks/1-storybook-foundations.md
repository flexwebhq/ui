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

S2. Light and dark: every story renders and passes the a11y check in **both** themes (CI must check both, not only the default).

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

## Tasks

- [x] T1 (S1, S3) Tooling: package.json, TS, Tailwind v4, shadcn/ui, Storybook 10 config (themes by `data-theme`, locale es/en), tokens file, lint. Commit 3195e74.
- [x] T2 (S1, S3) 00 Foundations stories: Colors, Typography, Spacing, Guidelines. Commit 76b6544.
- [x] T3 (S1, S2) 01 Atoms: Button, IconButton, Icon, Badge, Input, Text, Heading, each with its own autodocs page. Commit e6a973d.
- [x] T4 (S1, S2) CI workflow (GitHub-hosted): lint, typecheck, build-storybook, a11y of every story in light and dark. Commit 1481687.
- [x] T5 (S4) Dockerfile.storybook + STORYBOOK-DOKPLOY.md + README update. Commit c51b861.
- [ ] T7 (S5, S6, S7) Owner addendum: viewports with rotation, English-only docs, theme registry so #2 only adds token sets.
- [ ] T6 PR (`Closes #1`, `Linear: FLX-63`), CI green. No merge.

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

- L3 (hilo, 2026-12-12): Stack pinned to Storybook 10.6.10 (11.x exists; spec says 10), TypeScript 6.0 (typescript-eslint
  does not support 7 yet), ESLint 10. Theme-independent tokens use names outside Tailwind's namespaces (`--size-*`,
  `--corner-*`, `--font-ui`, `--font-code`) so `@theme inline` can point at them without a cycle.
- L4 (hilo, 2026-12-12): Evidence. `npm test` 57 contrast checks pass (light + dark); a mutation of light `accent-ink`
  to raw `accent` fails 5 of them. `scripts/a11y.mjs` (axe-core WCAG 2.2 A/AA, Playwright): 37 stories x light/dark x
  es/en = 148 passed; injected light-only (Text accent -> raw accent) and dark-only (Badge `dark:text-line`) violations
  were both caught (exit 1). alebak727 lacks Chromium system libs, so a11y runs locally in
  `mcr.microsoft.com/playwright:v1.66.0-noble`; CI installs Chromium with `--with-deps`. `storybook dev --smoke-test`
  passes. `docker build -f Dockerfile.storybook .` builds; the container serves `/`, `/index.json` (48 entries: 37
  stories + 11 docs, levels 00 and 01) and `/iframe.html` with 200.
- L5 (hilo, 2026-12-12): Slice size: ~2,070 authored lines in 5 work-unit commits (tooling, foundations, atoms, CI,
  preview), one PR as the issue asks; each commit is reviewable alone.
