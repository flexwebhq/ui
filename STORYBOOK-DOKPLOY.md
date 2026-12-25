# Storybook: local, review and Dokploy

The Storybook is a static site with no API, database or runtime configuration; nginx serves the generated files.

## Run locally

```sh
npm ci
npm run storybook          # http://localhost:6006
```

Use the toolbar to switch the **Theme** (the family: Flexweb, Catppuccin, Nord, Dracula, Tokyo Night, Rosé Pine,
Gruvbox, Solarized, One, Kanagawa, Everforest, GitHub), the **Mode** (Light / Dark), the **Variant** (shown only for a
family with several palettes in the current mode, such as Catppuccin dark: Mocha, Frappé, Macchiato), the **Content**
language (Español / English) and the viewport. Every story must look right and pass the a11y panel in light and dark.

The accessibility extras (attributes on `<html>`, `src/styles/modes.css`): **Direction** (LTR / RTL), **Text size**
(100 % / 125 % / 200 %, WCAG 1.4.4), **Motion** (Full / Reduced: forces the `prefers-reduced-motion` behavior),
**Density** (Comfortable / Compact: a smaller `--space`) and **Forced colors** (Off / Active: emulates
`forced-colors: active` with CSS system colors; the real media query is checked in Chrome DevTools > Rendering >
Emulate CSS media feature forced-colors). Color vision deficiencies come from the a11y addon's **Vision** tool in the
toolbar (nothing disables it). Every story must keep working with each extra on.

- **Content** is the language of the component demo copy only. Storybook's UI and every docs page, including the
  00 Foundations pages, are English.
- **Viewports** (toolbar, with the rotate button for landscape): Mobile (iPhone SE 375×667, iPhone 15 393×852,
  iPhone 15 Pro Max 430×932, Pixel 8 412×915, Galaxy S24 360×780), Tablet (iPad Mini 768×1024, iPad Air 820×1180,
  iPad Pro 12.9" 1024×1366, Galaxy Tab S9 800×1280) and Desktop (1280×800, 1366×768, 1440×900, 1536×864, 1920×1080,
  2560×1440). The default is the full preview area.

## Themes and brand

Theme and mode are separate: `data-theme="<family>"` and `data-mode="light|dark"` on `<html>` (no `data-mode` follows
the operating system; `data-variant` picks a family's extra palette in a mode). Theme families are token sets
registered in `src/styles/themes/themes.json`; every family but Flexweb is generated from its upstream palette
(`scripts/themes/sources.mjs` -> `node scripts/build-themes.mjs`). The toolbar, the `dark:` variant, the contrast test
and the a11y run pick it up from the registry; `00 Foundations/Themes` shows every palette's tokens, AA results,
license, source and deviations. A company brand sits in a second cascade layer (`fw-brand`, `src/styles/brand.css`) and may override only
`--accent` and `--accent-ink` (plus a `--brand-logo` hook) when the host sets `data-brand`. Details:
`src/styles/themes/README.md`.

## Checks (the same ones CI runs)

```sh
npm run lint
npm run typecheck
npm test                   # token contrast, WCAG AA in every palette (family x mode x variant); generated files fresh
npm run build-storybook    # writes storybook-static/
npm run test:a11y          # axe-core on every story in every palette (Flexweb also in es and en)
```

### CI matrix

| Job | Covers |
| --- | --- |
| Lint, typecheck and unit tests | Token contrast of all 37 palettes (25 text pairs at 4.5:1, 3 UI pairs at 3:1), registry, generated files, CI matrix list |
| Storybook build | One static build, shared with the a11y jobs as an artifact |
| Storybook manager loads | Opens the built Manager UI (`index.html`, not only the preview iframe) in the default state, a family with variants in light, dark and a dark variant, and every accessibility mode; fails on any page or console error or the manager's "Something went wrong" page (`npm run test:manager`, same Playwright setup as `test:a11y`) |
| a11y (`<family>`), 12 jobs in parallel | Every story in every palette of that family; Flexweb light and dark also in both demo languages; the Flexweb job adds one extra combination, `flexweb/light/light+extras` (RTL, 200 % text, reduced motion, compact density, forced colors all on, language `es`) |
| CI gate | Succeeds only if every job above succeeded. Branch protection requires it plus "Lint, typecheck and unit tests", so adding a family never touches the protection |

Each a11y job runs at most a few hundred axe checks (Gruvbox, the largest, has 6 palettes), so the wall time stays
close to one job's.

`test:a11y` needs Playwright's headless Chromium (`npx playwright install --with-deps --only-shell chromium`). On a
host without its system libraries (such as alebak727), run it in the Playwright image instead, with the version from
`package-lock.json`:

```sh
docker run --rm --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/work -w /work \
  mcr.microsoft.com/playwright:v1.66.0-noble node scripts/a11y.mjs
```

Add `--theme <family>[,<family>…]` to run only some families (CI runs one job per family). Failures are printed per
story, palette (`family/mode/palette`) and language; the full result is in `a11y-report/report-<families>.json`.

## Build the preview image

```sh
docker build -f Dockerfile.storybook -t flexweb-ui-storybook .
docker run --rm -p 127.0.0.1:6006:80 flexweb-ui-storybook   # http://localhost:6006
```

## Dokploy (alebak727)

1. Create an **Application** named `flexweb-ui-storybook` in the development environment of the alebak727 Dokploy.
2. Provider: GitHub, repository `flexwebhq/ui`, branch `main`.
3. Build type **Dockerfile**: Dockerfile path `Dockerfile.storybook`, Docker context `.` (repository root).
4. **Domains**: `sb-flexweb-ui.alebak.dev`, HTTPS, path `/`, container port **80**. Do not expose a host port.
5. Turn **Auto Deploy** on so every push to `main` rebuilds it. This is the one fixed Storybook, always `main`.
6. **No per-PR preview deployments** (owner decision, 2026-12-12). Pull requests are reviewed over Tailscale instead
   (below).
7. Environment variables: none. The image needs no keys, databases or production values.

## Review a pull request (Tailscale)

The hilo builds its branch and serves it on alebak727's Tailscale IP, port 6100 + issue number, never on `0.0.0.0`:

```sh
npm run build-storybook
npx http-server storybook-static -a 100.88.167.115 -p 6101   # issue 1; run in the background
```

The URL (`http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6101`) goes in the PR body with the PR number. Stop the server
when the PR closes. Details: `AGENTS.md`, Review flow.

## Component documentation

The sidebar follows Atomic Design, numbered:

- `00 Foundations`: Colors, Typography, Spacing, Guidelines.
- `01 Atoms`: Badge, Button, Heading, Icon, IconButton, Input, Text.
- `02 Molecules`, `03 Organisms`, `04 Templates` and `05 Pages` appear when they have content.

Every component has its own stories file next to it (`src/components/<level>/<Component>/<Component>.stories.tsx`)
with `tags: ["autodocs"]` and `parameters.docs.description.component`, so it gets its own **Docs** page. Never add a
combined overview page. Docs text is English only. Component demo copy exists in Spanish and English (`useCopy` from `src/docs/locale.tsx`);
the foundations pages do not use it. Stories never
set `globals` (that locks the toolbar); use `parameters.initialGlobals`.
