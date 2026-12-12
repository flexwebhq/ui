# Storybook: local, review and Dokploy

The Storybook is a static site with no API, database or runtime configuration; nginx serves the generated files.

## Run locally

```sh
npm ci
npm run storybook          # http://localhost:6006
```

Use the toolbar to switch the **Theme** (the family; today only Flexweb), the **Mode** (Light / Dark), the **Content**
language (Español / English) and the viewport. Every story must look right and pass the a11y panel in light and dark.

- **Content** is the language of the component demo copy only. Storybook's UI and every docs page, including the
  00 Foundations pages, are English.
- **Viewports** (toolbar, with the rotate button for landscape): Mobile (iPhone SE 375×667, iPhone 15 393×852,
  iPhone 15 Pro Max 430×932, Pixel 8 412×915, Galaxy S24 360×780), Tablet (iPad Mini 768×1024, iPad Air 820×1180,
  iPad Pro 12.9" 1024×1366, Galaxy Tab S9 800×1280) and Desktop (1280×800, 1366×768, 1440×900, 1536×864, 1920×1080,
  2560×1440). The default is the full preview area.

## Themes and brand

Theme and mode are separate: `data-theme="<family>"` and `data-mode="light|dark"` on `<html>` (no `data-mode` follows
the operating system; `data-variant` picks a family's extra palette in a mode). Theme families are token sets
registered in `src/styles/themes/themes.json`; adding one is a CSS file with a block per palette that defines every
semantic token, one registry entry and one `@import` in `src/styles/themes/index.css`. The toolbar, the `dark:`
variant, the contrast test and the a11y run pick it up from the registry. A company brand sits in a second cascade layer (`fw-brand`, `src/styles/brand.css`) and may override only
`--accent` and `--accent-ink` (plus a `--brand-logo` hook) when the host sets `data-brand`. Details:
`src/styles/themes/README.md`.

## Checks (the same ones CI runs)

```sh
npm run lint
npm run typecheck
npm test                   # token contrast, WCAG AA in every palette (family x mode)
npm run build-storybook    # writes storybook-static/
npm run test:a11y          # axe-core on every story: every family x light/dark x es/en
```

`test:a11y` needs Playwright's headless Chromium (`npx playwright install --with-deps --only-shell chromium`). On a
host without its system libraries (such as alebak727), run it in the Playwright image instead, with the version from
`package-lock.json`:

```sh
docker run --rm --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/work -w /work \
  mcr.microsoft.com/playwright:v1.66.0-noble node scripts/a11y.mjs
```

Failures are printed per story, theme/mode and language; the full result is in `a11y-report/report.json`.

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
