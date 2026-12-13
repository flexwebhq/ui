# 7 — Workspace shell organisms and page-story infrastructure

GitHub: flexwebhq/ui#7 · Branch: `feat/7-workspace-shell` · Worktree: `/data/Projects/flexwebhq/ui-worktrees/7-workspace-shell`.
Repo rules: `AGENTS.md` (Atomic Design levels, light/dark, tokens only, review over Tailscale on port 6107). Read until `## Log`.

## Specs

S1. Issue #7, verbatim:

Title: Workspace shell organisms and page-story infrastructure (rail, sidebar, tabs, bottom bar, agent panel)

Linear: FLX-63

## Why
F1-F3 (and later flows) all live inside the single Flexweb workspace: one React SPA over the REST API, with the menu built by the ACL. They share a shell; painting it once avoids three divergent versions. Nothing of this exists in `ui` yet (only atoms).

## Scope
Foundation for page stories:
- **Story infrastructure**: MSW wiring in Storybook (handlers per story), typed fixtures folder (`src/fixtures/`), es/en copy helper bound to the locale toolbar, viewport presets (mobile/tablet/desktop), a "role" toolbar/parameter (site admin, editor, salesperson, manager, external client) that feeds fixtures.
- **Molecules** (`02 Molecules`): form field (label + input + error), menu item, tab, avatar/user chip, empty state, skeleton/loading block, toast/alert, banner.
- **Organisms** (`03 Organisms`): **rail** (app switcher icons), **sidebar** (menu built from a permission list; an app without permission appears nowhere), **tabs** (workspace tabs), **bottom bar** (environment, pending changes, tasks, agent status), **agent panel** (closed, open, working; visual only), **top bar / user menu**.
- **Template** (`04 Templates`): Workspace shell composing the above; collapses to bottom navigation on mobile.
- Each with all states and mobile/tablet/desktop.

## Out of scope
- Real agent behavior (F5), real routing/auth, API client.
- The pages themselves (F1-F3 issues).

## Done when
- The shell template renders with a fixture permission list, and removing an app from the list removes it from rail, sidebar and tabs.
- Each organism has stories for all states, light/dark, es/en, three viewports; a11y passes.
- Existing atoms are reused; no duplicated primitives.

## Common rules (apply to every screen)
- **States** for each screen: empty, loading, data, error, no permission.
- **Responsive**: mobile, tablet and desktop viewports for every page story.
- **Data**: MSW handlers with **typed fixtures** (TypeScript types mirroring the future spec schemas). Stories never call a real API.
- **Copy**: Spanish and English through the existing `es`/`en` locale toolbar; demo copy exists in both.
- **Themes**: light and dark in every family (existing Theme/Mode toolbar); a11y addon passes; tokens only.
- Each page story is `tags: ["autodocs"]` under `05 Pages/...`, with `parameters.docs.description.component`.
- Existing today (do not duplicate): atoms Button, IconButton, Icon, Input, Badge, Text, Heading; no molecules or organisms yet. The themes work (#2, PRs #4-#6) is independent.
- Review flow per AGENTS.md: small PRs (~400 lines), Storybook of the branch served over Tailscale.
- Flows come from the Linear doc "Mapa de flujos (borrador)"; the ACL model from "Propuesta: usuarios, roles y ACL" (FLX-45).


### Comments

S2. Chief Orchestrator (2026-12-13): owner wants the pages painted now. Use **typed MSW fixtures**; validation against the `spec` JSON Schemas is a follow-up checkbox (the spec coordinator will say when flexwebhq/spec #2/#3 merge). Do not block on spec.

S3. Other hilos depend on this: #8 (F1 Entrar) needs the story infrastructure (MSW wiring, fixtures folder, copy helper, role toolbar) and the form-field molecule; #9 and #10 need the whole shell. So deliver as **chained small PRs (~400 authored lines each)**, the first one being **story infrastructure + molecules**, and report it with `hilo ask` as soon as that first PR is pushed (branch name + PR), so the coordinator can start #8 on top of it.

S4. Themes work (#2, PRs #4–#6) is not merged yet and is independent: build on `main`, tokens only (no raw colors), so nothing breaks when the theme families land.

## Tasks

- T1 (S1–S3) PR A (`feat/7-workspace-shell`): Storybook MSW wiring, `src/fixtures/` typed fixtures, es/en copy helper, role toolbar/parameter, viewport presets, component tests (Vitest), `CI gate` job; molecule form field (what #8 needs). Report with `hilo ask` once pushed.
- T2 (S1) PR B (`feat/7-state-molecules`, on A): molecules toast/alert, skeleton, empty state.
- T2b (S1) PR B2 (`feat/7-shell-molecules`, on B): molecules menu item, tab, avatar/user chip, banner.
- T3 (S1) PR C1 (`feat/7-nav-organisms`, on B2): 03 Organisms Rail, Sidebar (from permission list), WorkspaceTabs.
- T3b (S1) PR C2 (`feat/7-status-organisms`, on C1): 03 Organisms BottomBar, AgentPanel, TopBar (user menu).
- T4 (S1) PR D (`feat/7-shell-template`, on C2): 04 Templates Workspace shell (mobile bottom navigation) + done-when checks; `Closes #7`.
- T5 Tailscale review URL (port 6107) in each PR body, CI green, no merge; final report with `hilo ask`.

## Log

- L1 (coordinator, 2026-12-13): issue approved; launched in parallel with the #2 chain awaiting owner review.
- L2 (hilo, 2026-12-13): decisions for T1. (a) `main` protection requires `CI gate` but `main`'s ci.yml has no such job (it lives in the unmerged #4 chain), so PR A adds a minimal `gate` job (`needs: [checks, storybook]`); when #4 lands, keep its version (adds `a11y`). (b) Component tests use Vitest + Testing Library on happy-dom (`npm test` runs node:test and Vitest). (c) The viewport toolbar sizes the iframe only inside the Storybook UI, so stories use `inViewport(preset)`: a frame of the preset size that is a CSS size container (`@container`), deterministic in docs and the a11y run. (d) MSW via `msw-storybook-addon` (CSF3 loader); over plain-http Tailscale there is no service worker, so the same handlers answer through a `fetch` wrapper (`.storybook/msw.ts`). (e) Split by size: PR A = infra + form field (~870 authored lines, mostly tests and stories; #8 needs both); state molecules in PR B, shell molecules in PR B2.
- L3 (hilo, 2026-12-13): PR A = #11, PR B = #12, reported to the coordinator. Shell design for T3-T4: organisms take wire types from `src/fixtures` (`App`, `MenuEntry`, `Session`) already filtered by `visibleApps`, never a permission check of their own. Rail: `<nav>` of app links (icon + name as accessible name, `aria-current`), `orientation` vertical (desktop/tablet) or horizontal (the mobile bottom navigation of the template); `appIcon()` maps `AppIcon` names to Lucide. Sidebar: app name + `MenuItem`s, collapsed variant, no-permission/empty via `EmptyState`, loading via `Skeleton`. WorkspaceTabs: `<nav><ul>` of `Tab`s, each tab carries `appId`; the template drops tabs whose app is not visible. BottomBar: environment, pending changes, running tasks, agent status (idle/working/offline). AgentPanel: closed/open/working, visual only. TopBar: site name, search button, user menu (`UserChip` compact trigger, `aria-expanded` disclosure with profile/sign out). Template: `@container` grid; below `@3xl` the rail becomes the bottom navigation and the sidebar a toggled drawer; every organism story renders in `inViewport(mobile|tablet|desktop)` where layout matters.
- L4 (hilo, 2026-12-13): T4 template decisions. `WorkspaceShell` takes the visible `apps` plus already-built data and never checks permissions: rail, sidebar (missing active app → no-permission state) and tabs (via `WorkspaceTabs`/`visibleTabs`) all follow that list. Layout is CSS-only with container queries on the shell: the vertical Rail (`@max-3xl:hidden`) and the horizontal bottom-navigation Rail (`@3xl:hidden`) are both in the DOM but only one displays; the sidebar is a drawer below `@3xl` (menu IconButton with `aria-expanded`/`aria-controls`) and collapsible above it (`defaultCollapsed` for tablet). One `<main>`, the status bar stays a `region`, nav landmarks are named (apps, "<app> menu", tabs). The agent panel keeps its open state internally, seeded from `agentState`. "Without CRM" and "NoPermission" stories use MSW handlers that drop `crm` (site admin data), demonstrating the done-when rule.
- L5 (hilo, 2026-12-13): delivered chain A #11 → B #12 → B2 #13 → C1 #15 → C2 #18 → D #19 (`Closes #7`), each based on the previous branch, review URL http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6107 (chain head). Evidence: local a11y 500/500 on the head; CI green on #11, #12, #13, #15. C2 fix after a11y: user-menu trigger lost its name below `@md` (`display:none` → `sr-only`); raw `shadow-md` → `shadow-soft` token. Coordinator check: Storybook manager (index.html) loads with the Role toolbar, 0 console errors. Assess (RDD on): B2 and C1+C2 medium, review not due. Follow-up: validate fixtures against spec JSON Schemas once spec #2/#3 merge.
