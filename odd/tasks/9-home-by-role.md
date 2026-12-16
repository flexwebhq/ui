# 9 — Pages: F2 Inicio por rol

GitHub: flexwebhq/ui#9 · Branch: `feat/9-home-by-role` (based on `feat/7-shell-template`, PR #19, the head of the #7 chain) · Worktree: `/data/Projects/flexwebhq/ui-worktrees/9-home-by-role`.
Repo rules: `AGENTS.md` (review over Tailscale on port 6109). Read until `## Log`.

## Specs

S1. Issue #9, verbatim:

Title: Pages: F2 Inicio por rol (home per role, ACL-built menu)

Linear: FLX-63
Depends on: the #7 (Workspace shell organisms) issue (rail, sidebar, tabs, bottom bar, agent panel).

## Why
F2 "Inicio por rol": in one screen each person sees what they need to do today. Key rule: everything is **closed by default; if a user has no permission for an app, that app appears nowhere** (menu, cards, search, agent tools). The menu is built from the ACL.

## Scope
Page stories under `05 Pages/Home`, one per role, on the ICYP site:
- **Site administrator home**: users and pending invitations, changes to review, installed apps, agent tasks.
- **Editor home**: Pages and media, changes to review; no CRM.
- **Salesperson home**: Quotiva (own clients, own quotes), tasks; no user admin.
- **External client home**: only their quotes (minimal workspace); also as account area of the public site.
- Parts: ACL-built menu, **app-contributed cards** (card slot component), pending list (changes to review, agent tasks), bottom bar (environment, pending changes, tasks, agent status).
- States per page: empty (new site, nothing installed), loading, data, error, no permission (a card whose data call returns 403 degrades; no ghost app).
- Per-role variants prove that a missing permission removes the app from every place.
- Mobile, tablet, desktop (bottom navigation on mobile).
- Missing components besides the shell: dashboard card, stat tile, pending list item, section header, role badge.
- `play` test: switching the role parameter changes the visible apps.
- Data: MSW + typed fixtures; copy es/en.

## Out of scope
- Real card data from apps, agent behavior (F5), notifications.

## Done when
- Four role homes render in all states, light/dark, es/en and three viewports; a11y passes; the role-switch `play` test passes.
- [ ] Follow-up: validate fixtures against the `spec` schemas for `GET /me/permissions` once the REST contract lands (flexwebhq/spec#5).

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

S2. Chief Orchestrator (2026-12-13): owner wants the pages painted now. Typed MSW fixtures; validation against the `spec` JSON Schemas stays a follow-up checkbox (spec coordinator will say when flexwebhq/spec #2/#3 merge).

S3. Reuse the #7 infrastructure and shell (MSW per-story handlers, `src/fixtures/`, useCopy/useLocale, Role toolbar, viewport presets, molecules, organisms, WorkspaceShell template). Never duplicate it; if something is missing there, ask the coordinator with `hilo ask`. Another hilo works in parallel on the sibling page issue (#9 F2 / #10 F3) on the same base: keep shared fixtures additive and in separate files to avoid conflicts.

S4. The PR base is `feat/7-shell-template` (PR #19). When the #7 chain merges, rebase onto `main` (merge if the guard blocks force push) and retarget. Small chained PRs (~400 authored lines). The Storybook manager (index.html) must load without console errors.

S5. Coordinator (2026-12-16), verbatim: "Hacé un PR nuevo encima de tu #21 después de mergear feat/7-agent-modes en tu rama (merge, no force push): Inicio arranca con el agente al centro (composer grande '¿Qué necesitás hoy?' reusando el composer del AgentPanel, sugerencias por rol, después pendientes); reemplazá StatTile/DashboardCard por MetricCard/TableCard del #7 donde corresponda, sin duplicar. CI gate verde, Storybook por Tailscale en 6109 reconstruido una vez al final."

## Tasks

- T1a (S1, S3) PR A (`feat/9-home-by-role`, base `feat/7-shell-template`): the missing components, tests first — 02 Molecules StatTile, PendingItem, SectionHeader, RoleBadge; 03 Organisms DashboardCard (the app-contributed card slot: data, loading, error, no permission).
- T1b (S1-S3) PR B (`feat/9-home-pages`, on A): home fixtures and MSW handlers in their own files (`src/fixtures/home*.ts`, additive), 05 Pages/Home: four role homes (site admin, editor, salesperson, external client + account area) with empty, loading, data, error, no permission; mobile/tablet/desktop; es/en.
- T2 (S1) in PR B: `play` test, switching the role changes the visible apps (menu and cards).
- T3 PRs with the Tailscale URL (port 6109), CI gate green, last PR `Closes #9`, no merge; report with `hilo ask`.

- T4 (S5, S1, L6) in PR B (#21; first built as PR C #37, folded into #21 per L6): merge `origin/feat/7-agent-modes` (no force push); HomePage leads with the agent (large `AgentComposer`, role suggestions filtered by the ACL from `GET /api/v1/home/suggestions`, then pending); stats become `MetricCard`s and `StatTile` is removed; `DashboardCard` stays as the app card slot (its loading/error/403 states have no #7 equivalent); stories on the new shell (no BottomBar); tests and play updated.
- T5 (S5) PR C to CI gate green, Storybook on 6109 rebuilt once at the end, report with `hilo ask` (≤5 lines).

## Log

- L1 (coordinator, 2026-12-13): launched on top of #7's PR #19 once the #7 chain was complete.
- L2 (hilo, 2026-12-13): PR A = #20 (`feat/9-home-by-role`: d0e3f6d components, 51791ed a11y fix — linked StatTile named by its visible text), CI gate green. PR B (`feat/9-home-pages`, on A): c0c3d0d fixtures (`src/fixtures/home.ts`, `homeHandlers.ts`, additive `fixtureRole()` getter and `house` app icon), 0d9222c HomePage + `src/docs/workspace-copy.ts`, 5d4c21b `05 Pages/Home` stories (4 roles × data/tablet/mobile/empty/loading/error/no-permission + external client account area) and RoleSwitch play. Decision: the play switches role with an in-story select (the Role toolbar cannot be driven from a play), and runs in CI through portable stories (`HomePage.stories.test.tsx`); mutation check: granting the editor `crm:read` makes it fail. Local a11y runs in the Playwright Docker image (host lacks libatk).
- L3 (owner on #9, 2026-12-16, verbatim): "Owner direction (2026-12-16): Home starts with the agent at the center (large composer, role-based suggestions, then pending items). Agent modes and shell structure: see the comment on #7." The #7 comment (same date) removes the bottom bar (environment, changesets and jobs become top-bar chips; agent state lives in the agent panel) and adds MetricCard/TableCard content anatomy and the AgentPanel with lead/side/closed modes; that chain is PRs #32-#36 (head `feat/7-agent-modes`). PRs #20/#21 still target the old shell (BottomBar). Hilo resumed after hibernation and asked the coordinator before rebasing.
- L4 (coordinator, 2026-12-16): S5. Owner's #7 comment of 2026-12-16 (verbatim in flexwebhq/ui#7) is the shell direction summarized in L3. Merge commit 7693d23 (conflict only in `organisms/index.ts`: BottomBar export dropped, DashboardCard kept).
- L5 (hilo, 2026-12-16): PR C = #37 (`feat/9-home-agent-center`, base `feat/9-home-pages`, `Closes #9`; #21 now says "Part of #9"). Commits: 1bfd765 suggestions fixtures + `/api/v1/home/suggestions` (T4a), 40e6e33 HomePage agent-first + `AgentComposer` `rows` (T4b), 07052f8 stories on the new shell, MetricCards, StatTile removed (T4c). Authored diff after the merge: 13 files, +257/−176. Local: tsc, eslint, node --test (163), vitest (131) green; mutation: dropping the suggestions' ACL filter fails RoleSwitch. Decision: `DashboardCard` stays (app card slot with loading/error/403; TableCard has no such states).
- L6 (coordinator, 2026-12-16, verbatim): "sí, avanzá así sin esperar el merge de #7: (1) merge de feat/7-agent-modes en #20 y retarget de #20 a feat/7-agent-modes (#36); (2) MetricCard/TableCard donde StatTile/DashboardCard dupliquen; (3) rehacé #21 con el composer central. Mi mensaje en cola dice lo mismo con 'PR nuevo encima de #21': ignorá esa parte y seguí tu plan." Supersedes S5's "PR nuevo" and T4's branch: #20 merged `feat/7-agent-modes`, dropped StatTile (fix commit restores the index export) and now targets `feat/7-agent-modes`; #37's commits were fast-forwarded into `feat/9-home-pages` (#21, again `Closes #9`) plus a merge of the updated #20; #37 closed. vitest 131 green after the merges.
