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

- T1 (S1–S3) PR A: Storybook MSW wiring, `src/fixtures/` typed fixtures, es/en copy helper, role toolbar/parameter, viewport presets; 02 Molecules.
- T2 (S1) PR B: 03 Organisms (rail, sidebar from permission list, tabs, bottom bar, agent panel, top bar/user menu).
- T3 (S1) PR C: 04 Templates Workspace shell (mobile bottom navigation) + done-when checks.
- T4 PRs with `Closes #7` on the last one, Tailscale review URL in each body, CI green, no merge.

## Log

- L1 (coordinator, 2026-12-13): issue approved; launched in parallel with the #2 chain awaiting owner review.
