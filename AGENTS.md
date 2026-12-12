# flexwebhq/ui — agent rules

Flexweb UI: the design system (React + shadcn/ui + shared CSS tokens), its Storybook, and later the admin panel SPA,
user portal and front-end edit mode. Org rules live in `~/Projects/flexwebhq/AGENTS.md` and win on conflict.

## Roles

- **Coordinator**: one agent session in the main checkout `/data/Projects/flexwebhq/ui`. It turns approved issues
  into hilos (one worktree + agent per issue), answers their routine questions, escalates scope, product, security,
  costs and shared environments to the Chief Orchestrator (`flexwebhq` herdr space) and then the owner. It never
  implements an issue itself and never merges.
- **Hilo**: one issue end to end in its worktree `~/Projects/flexwebhq/ui-worktrees/<issue>-<slug>`, branch
  `feat/<n>-<slug>` or `fix/<n>-<slug>` from `main`. Tests, code, docs, commits, push, PR. Questions only via
  `hilo ask`. Heavy commands (installs, builds, test suites) via `hilo run -- …`.

## Workflow

1. **Issue-first.** No GitHub issue with `status:approved` (referencing `Linear: FLX-<n>`), no branch. Exceptions:
   typos and docs.
2. Feature document `odd/tasks/<issue>-<slug>.md` in the worktree is the spec; it is committed with the work.
3. Conventional Commits, reviewable slices (~400 authored lines), tests and docs in the same commit as the behavior.
4. PR body: `Closes #<n>`, `Linear: FLX-<n>`, what changed, how it was verified, the branch's Storybook review URL
   over Tailscale (see Review flow).
5. CI runs on **GitHub-hosted runners** (public repo; never self-hosted). Merge only with green checks and the
   owner's explicit authorization.
6. Everything in the repo is English. Agents talk to the owner in Spanish.

## Storybook and Atomic Design

Mirrors the WooWagers Storybook (`/data/Projects/alebak/woowagers/web/.storybook/`).

- Stack: Storybook 10 (`@storybook/react-vite`), React 19, TypeScript (strict), Tailwind v4, shadcn/ui, Lucide icons.
  Addons: `addon-a11y`, `addon-docs`, `addon-themes`.
- **Sidebar levels** (numbered titles): `00 Foundations`, `01 Atoms`, `02 Molecules`, `03 Organisms`,
  `04 Templates`, `05 Pages`. A level appears only when it has content. Story title = `"<level>/<Component>"`.
- Components live by level (`src/components/{atoms,molecules,organisms,templates,pages}/`), each with its own
  `*.stories.tsx`.
- **One component, one docs page**: every stories file has `tags: ["autodocs"]` and
  `parameters.docs.description.component`. Never a combined overview page.
- **Light and dark, always.** Theme and mode are separate attributes on the root: `data-theme` is the family (toolbar
  **Theme**), `data-mode` is `light|dark` (toolbar **Mode**). Every story must render and pass a11y in light and dark
  of every family. Locale toolbar `es` / `en`; demo copy exists in both.
- Stories never set `globals` (it locks the toolbar); use `parameters.initialGlobals`.
- **Tokens**: CSS custom properties in one file are the single source of colors, type, spacing, radius, shadows and
  motion for the panel and for sites. Components use tokens only (no raw hex/oklch in components). Text colors must
  meet WCAG AA in both modes (`accent-ink` for accent-colored text in light).
- Respect `prefers-reduced-motion`.
- **License hygiene**: this package is MIT and redistributable. No code from React Bits (MIT + Commons Clause) or
  any other non-redistributable source.

## Environments

- **One fixed Storybook, built from `main`**: alebak727 Dokploy, `sb-flexweb-ui.alebak.dev` (static build,
  `Dockerfile.storybook`, nginx), auto-deploy on push to `main`. No secrets, no data, never Ximware.
- **No per-PR previews** for now.
- Never touch Ximware without the owner's explicit authorization.
- Before heavy work on alebak727: RAM ≥ 4 GB free, `/data` ≥ 20 GB free, load ≤ cores.

## Review flow

Owner decision (2026-12-12): "NO per-PR previews for now. Instead, ONE fixed Storybook built from main on the
alebak727 Dokploy: domain sb-flexweb-ui.alebak.dev, Dockerfile.storybook (static, nginx), auto-deploy on push to main,
no secrets, no data, never Ximware. Review flow per PR: the hilo serves its branch's Storybook over Tailscale and gives
the owner that URL plus the PR number. Small PRs (~400 lines), parallel hilos for independent issues within capacity."

- The hilo builds its branch (`npm run build-storybook`) and serves `storybook-static/` on alebak727's Tailscale IP
  `100.88.167.115` (host `albk-vm-cap-ash-01.tailfba4bc.ts.net`), port **6100 + <issue>** (issue 1 → 6101), in the
  background. Never bind `0.0.0.0`:

  ```sh
  npx http-server storybook-static -a 100.88.167.115 -p 6101
  ```

- The PR body carries that URL (`http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6101`); give the owner the URL and the PR
  number. Rebuild after each push so the URL shows the branch head.
- When the PR closes, stop the server.
- Small PRs (~400 authored lines); parallel hilos for independent issues, within `hilo capacity`.
