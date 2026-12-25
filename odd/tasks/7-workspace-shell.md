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

S5. Owner design direction (issue #7 comment by alebak, 2026-12-16), verbatim; it supersedes the bottom bar of S1:

> Owner design direction for the workspace shell (2026-12-16). It applies to this issue and to #9 (Home by role). It supersedes the "bottom bar" of the original reference layout.
>
> ## Agent prominence: three modes of the same agent
> The agent is a first-class surface, inspired by Claude Design. One conversation keeps its state across three modes. The user switches modes with a button or a shortcut.
>
> 1. **Lead mode (Claude Design style).** The conversation is the main, wide left column; the app view becomes a **canvas** on the right (table, record, site page). Proposed changes preview live in the canvas, with diffs, and are approved there. Used for editing the site, building a Quotiva quote and configuring permissions.
> 2. **Side mode.** The app is the main view; the agent sits in a full-height right panel that **pushes** the content (it reflows, no overlay).
> 3. **Closed mode.** A floating button, "Copiloto ⌘L".
>
> **Home (#9)** starts with the agent at the center: a large composer ("¿Qué necesitás hoy?"), role-based suggestions, then the user's pending items.
>
> In every mode the agent only sees what the user's ACL allows. The panel header says so ("Uso los mismos datos que ves").
>
> ## Shell structure (reference: an agent dashboard built with shadcn)
> - **Left icon rail:** logo plus a collapse button on top. App icons come from the ACL and are grouped by spacing, without labels. Settings, organization, help and avatar sit at the bottom. The active icon gets a grey background.
> - **Secondary sidebar** only when an app has many sections. Otherwise rail + tabs are enough.
> - **Top bar** in a rounded card:
>   - Left: context chips.
>   - Right: global actions (agent button, light/dark toggle, notifications with an unread dot).
>   - **Bottom bar removed.** Environment (staging/production), pending changesets and jobs become chips in the top bar. Agent state lives in the agent panel.
> - **Content anatomy, reusable by apps and by agent answers:**
>   - **Metric card:** icon, title, ⋮ menu; big number with its unit; one context line.
>   - **Table card:**
>     - Segmented tabs on the left, search on the right.
>     - Sortable headers.
>     - Category = outlined uppercase badge; status = filled badge with a dot.
>     - Selected row = left accent bar.
>   - **Hero visual** (optional per app): the state at a glance.
> - **Agent panel:**
>   - **Header:** agent name + current context ("Pedidos · TRK-204"), new chat, history, close or mode switch.
>   - **Empty state:** icon, greeting with the user's name, one line about what it can do, 3-4 suggestions.
>   - **Messages:** user = grey bubble on the right; agent = no bubble, small "COPILOTO" label. Rich blocks reuse the app's organisms (table, metric card, record card), followed by follow-up suggestions. A "Ir al último" jump button appears when scrolled up.
>   - **Composer** pinned at the bottom: context chip (current app or record), + attach, dictation, model picker (when allowed), send, shortcut hint line.
> - **Style:** near-monochrome neutral base with one accent (brand or theme), thin borders, generous whitespace, small type.

S6. Coordinator (2026-12-16), verbatim: see L7. Constraints: new PRs chained on `feat/7-shell-template` (#19) without rewriting the open PRs; ~400 lines each; CI gate green; Storybook on Tailscale port 6107 rebuilt ONCE at the end; heavy steps via `hilo run`, nothing in parallel, prefer GitHub CI; final report ≤ 5 lines with `hilo ask`. The Home composer of S5 belongs to #9 (out of scope here).

## Tasks

- T1 (S1–S3) PR A (`feat/7-workspace-shell`): Storybook MSW wiring, `src/fixtures/` typed fixtures, es/en copy helper, role toolbar/parameter, viewport presets, component tests (Vitest), `CI gate` job; molecule form field (what #8 needs). Report with `hilo ask` once pushed.
- T2 (S1) PR B (`feat/7-state-molecules`, on A): molecules toast/alert, skeleton, empty state.
- T2b (S1) PR B2 (`feat/7-shell-molecules`, on B): molecules menu item, tab, avatar/user chip, banner.
- T3 (S1) PR C1 (`feat/7-nav-organisms`, on B2): 03 Organisms Rail, Sidebar (from permission list), WorkspaceTabs.
- T3b (S1) PR C2 (`feat/7-status-organisms`, on C1): 03 Organisms BottomBar, AgentPanel, TopBar (user menu).
- T4 (S1) PR D (`feat/7-shell-template`, on C2): 04 Templates Workspace shell (mobile bottom navigation) + done-when checks; `Closes #7`.
- T5 Tailscale review URL (port 6107) in each PR body, CI green, no merge; final report with `hilo ask`.
- T6 (S5, S6) PR E (`feat/7-topbar-chips`, on D): TopBar as a rounded card: context chips left (environment, pending changesets, jobs), global actions right (agent button, light/dark toggle, notifications with unread dot); BottomBar organism removed; shell updated.
- T7 (S5) PR F (`feat/7-rail-anatomy`, on E): Rail: logo + collapse on top, ACL app icons grouped by spacing without labels, settings/organization/help/avatar (user menu) at the bottom, active icon on a grey background.
- T8 (S5) PR G (`feat/7-content-cards`, on F): organisms MetricCard and TableCard (segmented tabs, search, sortable headers, outlined uppercase category badge, filled status badge with dot, selected row accent bar).
- T9 (S5) PR H (`feat/7-agent-panel-anatomy`, on G): AgentPanel anatomy: header (name, context, ACL note, new chat, history, mode switch, close), empty state, messages (user grey bubble, COPILOTO label, rich blocks, follow-ups, jump to latest), composer.
- T10 (S5) PR I (`feat/7-agent-modes`, on H): shell agent modes Lead (chat left, canvas right with diffs and approval) / Side (pushes content) / Closed (floating "Copiloto ⌘L"), one conversation, button + ⌘L shortcut.
- T11 (S6) Storybook rebuilt once at the chain head on 6107, URL in each PR body, CI green, report with `hilo ask` (≤ 5 lines).

## Log

- L1 (coordinator, 2026-12-13): issue approved; launched in parallel with the #2 chain awaiting owner review.
- L2 (hilo, 2026-12-13): decisions for T1. (a) `main` protection requires `CI gate` but `main`'s ci.yml has no such job (it lives in the unmerged #4 chain), so PR A adds a minimal `gate` job (`needs: [checks, storybook]`); when #4 lands, keep its version (adds `a11y`). (b) Component tests use Vitest + Testing Library on happy-dom (`npm test` runs node:test and Vitest). (c) The viewport toolbar sizes the iframe only inside the Storybook UI, so stories use `inViewport(preset)`: a frame of the preset size that is a CSS size container (`@container`), deterministic in docs and the a11y run. (d) MSW via `msw-storybook-addon` (CSF3 loader); over plain-http Tailscale there is no service worker, so the same handlers answer through a `fetch` wrapper (`.storybook/msw.ts`). (e) Split by size: PR A = infra + form field (~870 authored lines, mostly tests and stories; #8 needs both); state molecules in PR B, shell molecules in PR B2.
- L3 (hilo, 2026-12-13): PR A = #11, PR B = #12, reported to the coordinator. Shell design for T3-T4: organisms take wire types from `src/fixtures` (`App`, `MenuEntry`, `Session`) already filtered by `visibleApps`, never a permission check of their own. Rail: `<nav>` of app links (icon + name as accessible name, `aria-current`), `orientation` vertical (desktop/tablet) or horizontal (the mobile bottom navigation of the template); `appIcon()` maps `AppIcon` names to Lucide. Sidebar: app name + `MenuItem`s, collapsed variant, no-permission/empty via `EmptyState`, loading via `Skeleton`. WorkspaceTabs: `<nav><ul>` of `Tab`s, each tab carries `appId`; the template drops tabs whose app is not visible. BottomBar: environment, pending changes, running tasks, agent status (idle/working/offline). AgentPanel: closed/open/working, visual only. TopBar: site name, search button, user menu (`UserChip` compact trigger, `aria-expanded` disclosure with profile/sign out). Template: `@container` grid; below `@3xl` the rail becomes the bottom navigation and the sidebar a toggled drawer; every organism story renders in `inViewport(mobile|tablet|desktop)` where layout matters.
- L4 (hilo, 2026-12-13): T4 template decisions. `WorkspaceShell` takes the visible `apps` plus already-built data and never checks permissions: rail, sidebar (missing active app → no-permission state) and tabs (via `WorkspaceTabs`/`visibleTabs`) all follow that list. Layout is CSS-only with container queries on the shell: the vertical Rail (`@max-3xl:hidden`) and the horizontal bottom-navigation Rail (`@3xl:hidden`) are both in the DOM but only one displays; the sidebar is a drawer below `@3xl` (menu IconButton with `aria-expanded`/`aria-controls`) and collapsible above it (`defaultCollapsed` for tablet). One `<main>`, the status bar stays a `region`, nav landmarks are named (apps, "<app> menu", tabs). The agent panel keeps its open state internally, seeded from `agentState`. "Without CRM" and "NoPermission" stories use MSW handlers that drop `crm` (site admin data), demonstrating the done-when rule.
- L5 (hilo, 2026-12-13): delivered chain A #11 → B #12 → B2 #13 → C1 #15 → C2 #18 → D #19 (`Closes #7`), each based on the previous branch, review URL http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6107 (chain head). Evidence: local a11y 500/500 on the head; CI green on #11, #12, #13, #15. C2 fix after a11y: user-menu trigger lost its name below `@md` (`display:none` → `sr-only`); raw `shadow-md` → `shadow-soft` token. Coordinator check: Storybook manager (index.html) loads with the Role toolbar, 0 console errors. Assess (RDD on): B2 and C1+C2 medium, review not due. Follow-up: validate fixtures against spec JSON Schemas once spec #2/#3 merge.
- L6 (owner, issue #7 comment, 2026-12-16), verbatim:

> Owner design direction for the workspace shell (2026-12-16). It applies to this issue and to #9 (Home by role). It supersedes the "bottom bar" of the original reference layout.
>
> ## Agent prominence: three modes of the same agent
> The agent is a first-class surface, inspired by Claude Design. One conversation keeps its state across three modes. The user switches modes with a button or a shortcut.
>
> 1. **Lead mode (Claude Design style).** The conversation is the main, wide left column; the app view becomes a **canvas** on the right (table, record, site page). Proposed changes preview live in the canvas, with diffs, and are approved there. Used for editing the site, building a Quotiva quote and configuring permissions.
> 2. **Side mode.** The app is the main view; the agent sits in a full-height right panel that **pushes** the content (it reflows, no overlay).
> 3. **Closed mode.** A floating button, "Copiloto ⌘L".
>
> **Home (#9)** starts with the agent at the center: a large composer ("¿Qué necesitás hoy?"), role-based suggestions, then the user's pending items.
>
> In every mode the agent only sees what the user's ACL allows. The panel header says so ("Uso los mismos datos que ves").
>
> ## Shell structure (reference: an agent dashboard built with shadcn)
> - **Left icon rail:** logo plus a collapse button on top. App icons come from the ACL and are grouped by spacing, without labels. Settings, organization, help and avatar sit at the bottom. The active icon gets a grey background.
> - **Secondary sidebar** only when an app has many sections. Otherwise rail + tabs are enough.
> - **Top bar** in a rounded card:
>   - Left: context chips.
>   - Right: global actions (agent button, light/dark toggle, notifications with an unread dot).
>   - **Bottom bar removed.** Environment (staging/production), pending changesets and jobs become chips in the top bar. Agent state lives in the agent panel.
> - **Content anatomy, reusable by apps and by agent answers:**
>   - **Metric card:** icon, title, ⋮ menu; big number with its unit; one context line.
>   - **Table card:**
>     - Segmented tabs on the left, search on the right.
>     - Sortable headers.
>     - Category = outlined uppercase badge; status = filled badge with a dot.
>     - Selected row = left accent bar.
>   - **Hero visual** (optional per app): the state at a glance.
> - **Agent panel:**
>   - **Header:** agent name + current context ("Pedidos · TRK-204"), new chat, history, close or mode switch.
>   - **Empty state:** icon, greeting with the user's name, one line about what it can do, 3-4 suggestions.
>   - **Messages:** user = grey bubble on the right; agent = no bubble, small "COPILOTO" label. Rich blocks reuse the app's organisms (table, metric card, record card), followed by follow-up suggestions. A "Ir al último" jump button appears when scrolled up.
>   - **Composer** pinned at the bottom: context chip (current app or record), + attach, dictation, model picker (when allowed), send, shortcut hint line.
> - **Style:** near-monochrome neutral base with one accent (brand or theme), thin borders, generous whitespace, small type.

- L7 (coordinator via hilo mail, 2026-12-16), verbatim:

> Coordinador: nueva dirección de diseño del owner para el shell (comentario del 2026-12-16 en el issue #7: gh issue view 7 --comments, el último). Agregalo verbatim como nueva entrada en ## Log y actualizá S/T. Implementalo en PRs nuevos encadenados encima de feat/7-shell-template (#19), sin reescribir los PRs ya abiertos: (1) agente en 3 modos de la misma conversación (Lead: chat a la izquierda y canvas a la derecha con diffs; Side: panel derecho que empuja el contenido; Closed: botón flotante 'Copiloto ⌘L'), con la anatomía del panel (header con contexto, estado vacío, mensajes, composer); (2) BottomBar ELIMINADA: entorno, changesets y jobs pasan a chips en la TopBar (card redondeada, acciones globales a la derecha); (3) rail según el comentario (logo + colapsar arriba, ajustes/org/ayuda/avatar abajo, activo con fondo gris); (4) anatomía reusable de contenido: metric card y table card como organismos (después #9 y #10 los adoptan). PRs ~400 líneas, CI gate verde, Storybook por Tailscale en 6107 reconstruido UNA vez al final. La máquina sigue cargada (load ~17): todo paso pesado con hilo run, nada en paralelo, preferí el CI de GitHub. Al terminar, reportá en hasta 5 líneas con hilo ask. Hablame siempre en español.
- L8 (hilo, 2026-12-16): owner direction delivered as chain E #32 (TopBar chips card, BottomBar removed) → F #33 (rail anatomy + `UserMenu` molecule) → G #34 (MetricCard, TableCard; Badge `outline` tone and `dot`) → H #35 (AgentPanel anatomy) → I (agent modes + `AgentCanvas`), each based on the previous branch, `Refs #7` (#19 still closes it). Decisions: search left out of the top bar (S5 lists only agent, light/dark, notifications); below `@3xl` the user menu sits in the top bar (the rail is the bottom navigation there); app groups are a `groups` prop of the rail (no `group` field in the wire types); the panel keeps one DOM slot and CSS `order` moves it between side and lead, so the composer draft survives mode switches (closing drops it); below `@3xl` lead mode shows the panel full width over the canvas. H and I were written by bounded workers (context backstop) and verified by the parent (tsc, eslint, vitest 104/104).
- L9 (hilo, 2026-12-16): PR I = #36. CI a11y failed on #35/#36 (`label-content-name-mismatch`: the Copiloto pill's aria-label hid its visible text). Fix on #35 (pill named by its text, action as tooltip, `aria-keyshortcuts="Meta+L Control+L"`, kbd aria-hidden), merged into #36. CI green on #32-#36; Storybook of the chain head rebuilt and served on 6107.
