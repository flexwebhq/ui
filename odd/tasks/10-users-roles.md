# 10 — Pages: F3 Usuarios, roles y permisos

GitHub: flexwebhq/ui#10 · Branch: `feat/10-users-roles` (based on `feat/7-shell-template`, PR #19, the head of the #7 chain) · Worktree: `/data/Projects/flexwebhq/ui-worktrees/10-users-roles`.
Repo rules: `AGENTS.md` (review over Tailscale on port 6110). Read until `## Log`.

## Specs

S1. Issue #10, verbatim:

Title: Pages: F3 Usuarios, roles y permisos (users, permission matrix, record groups, view as, audit)

Linear: FLX-63
Depends on: the #7 (Workspace shell organisms) issue; reuses the F1/F2 form field and card components if already merged.

## Why
F3 "Usuarios, roles y permisos" is **the most important flow of the product**: if it is clear, everything else holds. The approved ACL model, quoted so this issue stands alone:
- **Roles are flat, Vendure-style**: a matrix of resources (rows) x actions (`ver`, `crear`, `editar`, `eliminar`, `exportar`, `aprobar` and app-specific) per site; several roles per user (union); a role can be created by **copying** another. UI principle: "what you see here is what is applied".
- Each matrix row has a **scope dropdown**: the app's named scopes ("Own", "My team", "All") or an admin-defined **record group** ("Group: North zone"). Record groups belong to one resource of one app, with **manual membership in v1**; free-form conditions do not exist.
- **Sensitive field groups** ("Cost and margin", "Personal data") are one checkbox each in the role; without it the fields disappear from API, UI and agent. UI components must tolerate missing fields.
- Closed by default; **explicit deny wins**; `require_rule` resources cannot be granted without scope; `risk: high` permissions ask for confirmation; external users never get core permissions (`usuarios.*`, `roles.*`, `auditoria.*`).
- **"View as"**: read-only only in v1, permission `usuarios.ver_como`, visible banner "Viewing as Ana (salesperson)" with exit button, mandatory reason, max 30 minutes, no passwords, tokens or agent history shown, every read audited.
- **Audit**: who changed what; retention 2 years for ACL/support, 1 year actions, 90 days denials/conversations; each user sees their own entries.
- Identity: a phone may be shared between accounts; 2FA optional; people are independent per site.

## Scope
Page stories under `05 Pages/Users and access`, example data **Quotiva on the ICYP site** (salesperson, manager, external client; plus site admin and editor):
- **Users** (list, search, filters by role/status/group, invite dialog, pending invitations).
- **User detail** (identity, roles and groups assignment, linked login methods, 2FA state, effective permissions "explain", audit tail, "View as" button).
- **Roles** (list, create, copy).
- **Permission editor**: the matrix with scope dropdown per row, sensitive field checkboxes, deny state, `risk: high` confirmation, warnings for broad roles.
- **Record groups** (list, create "North zone", manual member picker, resource/app).
- **View as** (reason dialog, read-only banner with timer, exit) over a Quotiva client list: the salesperson sees only own clients, the manager the team.
- **Audit** (filterable table, entry detail, retention note).
- States per screen: empty, loading, data, error, no permission (a salesperson opening Users sees "no permission", not an empty list).
- Per-role variants: admin sees everything; editor and salesperson get the no-permission state; the external client never reaches these pages.
- Mobile, tablet, desktop (matrix scrolls horizontally with a sticky first column on mobile).
- Missing components: **permission matrix**, **scope dropdown** (named scopes + record groups), **data table** (sort, filter, pagination, row actions, bulk select), multi-select/combobox, dialog/sheet, checkbox/switch, member picker, read-only banner, timeline/audit entry, confirmation dialog, filter bar. Reuse existing atoms.
- `play` tests: invite a user, assign "Salesperson", open "View as", see own clients only; edit a role and see the effective-permissions explanation change.
- Data: MSW + typed fixtures; copy es/en.
- Slice into PRs of about 400 lines (table + users; matrix + roles; record groups; view as + audit).

## Out of scope
- Real enforcement or API; agent actions (the agent can never edit roles or use "view as"); "act as" (later); platform-account/support screens.

## Done when
- All screens render in every state and role variant, light/dark, es/en, three viewports; a11y passes; both `play` tests pass.
- [ ] Follow-up: validate fixtures against the `spec` JSON Schemas (flexwebhq/spec#2, #3, #4, #5) once they land.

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

## Tasks

- T1 (S1, S3) Page stories in 05 Pages with all states, per-role variants, es/en, light/dark, mobile/tablet/desktop.
- T2 (S1) `play` interactions the issue asks for.
- T3 PR(s), last with `Closes #10`, Tailscale URL, CI green (`CI gate`), no merge.

Slices (one commit and one chained PR each; PR1 base `feat/7-shell-template`, each next PR on the previous branch):

- T1.1 (S1, S2, S3) Access fixtures in their own files (`src/fixtures/access*.ts`): users, invitations, roles, resources, record groups, Quotiva clients, audit; ACL logic (union, deny wins, require_rule, external users, explain) with unit tests; MSW handlers.
- T1.2 (S1) Atoms Checkbox, Switch, Select; molecules Dialog, ConfirmDialog, FilterBar.
- T1.3 (S1) Organism DataTable (sort, filter, pagination, row actions, bulk select); molecule MultiSelect (combobox and member picker).
- T1.4 (S1, S3) Page frame over WorkspaceShell; pages Users (list, search, filters, invite dialog, pending invitations) and User detail; all states and role variants.
- T1.5 (S1) Molecule ScopeSelect; organism PermissionMatrix (scope per row, deny, sensitive field groups, risk: high confirmation, broad-role warning, sticky first column).
- T1.6 (S1, T2) Pages Roles (list, create, copy) and Role editor; play: edit a role and see the explanation change.
- T1.7 (S1) Page Record groups (list, create "North zone", member picker).
- T1.8 (S1, T2) Molecules ViewAsBanner, AuditEntry; pages View as and Audit; play: invite, assign Salesperson, View as, own clients only.

## Log

- L1 (coordinator, 2026-12-13): launched on top of #7's PR #19 once the #7 chain was complete.
- L2 (hilo, 2026-12-13): slices committed in chain order, one PR each — T1.1 `f6322f8`, T1.2 `cbd0884`, T1.3 `94dad73`, T1.4 `ae9a88c` (Users) + `1ca7f4f` (User detail, AuditEntry), T1.5 `bdda2b5`, T1.6 `fa6dbfa`, T1.7 `4b3ab12`, T1.8 `9833a7b` (View as, flow play) + `c0e0aa5` (Audit). Fixtures stay in their own files (`src/fixtures/access*.ts`, `acl.ts`); shared fixtures untouched. The users app's extra sections (record groups, audit) come from `withAccessMenu`, not from `apps.ts`.
- L3 (hilo, 2026-12-13): decisions. Per-role variants use `asRole(role)` MSW handlers (story `globals` are forbidden and `initialGlobals` is project-level only). Plays run in CI through Vitest portable stories (`RoleEditorPage.test.tsx`, `UsersAndAccessFlow.test.tsx`). Two background workers failed on infrastructure (process cleanup unconfirmed) before writing; their units were done inline. Sidebar entries of the shell are plain links (the template has no entry callback), so in-page navigation lives in the pages and the Flow story.
- L4 (hilo, 2026-12-13): PRs #22-#31 (chain from `feat/7-shell-template`, #31 `Closes #10`). CI a11y failed on `scrollable-region-focusable` (MultiSelect list inside a disabled fieldset; effective permissions table wrapper). Fixed with focusable scroll regions and per-control disabling; the guard blocked the force push, so fixes are new commits merged forward through the chain. CI gate green on all ten PRs. Local builds paused by the coordinator (alebak727 overloaded); a11y verified in CI only.
