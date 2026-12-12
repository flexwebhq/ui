# Storybook: local and Dokploy preview

The Storybook is a static site with no API, database or runtime configuration; nginx serves the generated files.

## Run locally

```sh
npm ci
npm run storybook          # http://localhost:6006
```

Use the toolbar to switch the theme (light / dark) and the demo language (Español / English). Every story must look
right and pass the a11y panel in both themes.

## Checks (the same ones CI runs)

```sh
npm run lint
npm run typecheck
npm test                   # token contrast, WCAG AA in light and dark
npm run build-storybook    # writes storybook-static/
npm run test:a11y          # axe-core on every story: light/dark x es/en
```

`test:a11y` needs Playwright's headless Chromium (`npx playwright install --with-deps --only-shell chromium`). On a
host without its system libraries (such as alebak727), run it in the Playwright image instead, with the version from
`package-lock.json`:

```sh
docker run --rm --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/work -w /work \
  mcr.microsoft.com/playwright:v1.66.0-noble node scripts/a11y.mjs
```

Failures are printed per story, theme and language; the full result is in `a11y-report/report.json`.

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
5. Turn **Auto Deploy** on so every push to `main` rebuilds the preview.
6. **Preview deployments** for pull requests from collaborators: Dokploy names them under the `*.alebak.dev` wildcard
   and deletes them when the PR closes. Post the preview URL on the PR.
7. Environment variables: none. The image needs no keys, databases or production values.

## Component documentation

The sidebar follows Atomic Design, numbered:

- `00 Foundations`: Colors, Typography, Spacing, Guidelines.
- `01 Atoms`: Badge, Button, Heading, Icon, IconButton, Input, Text.
- `02 Molecules`, `03 Organisms`, `04 Templates` and `05 Pages` appear when they have content.

Every component has its own stories file next to it (`src/components/<level>/<Component>/<Component>.stories.tsx`)
with `tags: ["autodocs"]` and `parameters.docs.description.component`, so it gets its own **Docs** page. Never add a
combined overview page. Demo copy exists in Spanish and English (`useCopy` from `src/docs/locale.tsx`). Stories never
set `globals` (that locks the toolbar); use `parameters.initialGlobals`.
