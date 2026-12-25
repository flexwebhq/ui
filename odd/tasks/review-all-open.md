# Review integration: all open ui PR chains in one Storybook

Branch: `review/all-open` (local integration branch; NEVER merged to main, never a PR). Worktree: `/data/Projects/flexwebhq/ui-worktrees/review-all-open`. Repo rules: `AGENTS.md`. Read until `## Log`.

## Specs

S1. Owner decision (via Chief Orchestrator, 2026-12-25), verbatim: "Build ONE review Storybook with ALL open chains stacked (themes #4-#6, shell #11-#13/#15/#18/#19/#32-#36, F1 #14/#16/#17, F2 #20/#21, F3 #22-#31) on a fresh integration branch (do not push it to main), serve it on Tailscale, verify headless (manager loads, 0 console errors) and send me the URL plus a per-flow index of where to look (story paths). [...] The owner reviews per flow and authorizes merging each chain in order; no merge before that."

S2. Merge order onto `origin/main` with `git merge --no-ff` (chain heads; each head contains its chain):
  1. themes: `origin/feat/2-toolbar-extras` (#6, contains #4-#5)
  2. shell: `origin/feat/7-agent-modes` (#36, contains #11-#19, #32-#35)
  3. F1: `origin/feat/8-sign-in-recovery` (#17, contains #14, #16)
  4. F2: `origin/feat/9-home-pages` (#21, contains #20)
  5. F3: `origin/feat/10-users-roles` (#31, contains #22-#30)
  Resolve conflicts here only, on this branch, preferring the later/fuller version (e.g. the full `CI gate` + `Storybook manager loads` CI from the themes chain; union of exports, fixtures and handlers). Record every conflict and how it was resolved in `## Log`: they are exactly what each chain will hit when it lands on main, so list them per chain.

S3. Checks on the integrated tree, all heavy steps via `hilo run --`: lint, typecheck, unit tests, `build-storybook`, `test:manager` (manager loads, 0 console errors), and a11y. A failure caused by the integration (not by a single chain) is fixed on this branch and reported; a failure that exists in a chain itself is reported with the PR number (do not fix the chain branches without asking).

S4. Serve the built Storybook detached on Tailscale: `setsid nohup npx --yes http-server storybook-static -a 100.88.167.115 -p 6199 -c-1 --silent &`, PID in `/tmp/sb-review-all-6199.pid`. URL: http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199. Verify headless that it answers 200, the manager has no error page and 0 console errors.

S5. Deliver a per-flow index for the owner: for each flow (Themes and toolbar #2, Shell #7, F1 Entrar #8, F2 Inicio #9, F3 Usuarios #10) the PRs, the story paths to open (sidebar titles, with direct `?path=/story/...` links on the 6199 URL) and what to check. Write it to `odd/review-index.md` on this branch and report it with `hilo ask`.

## Log

- L1 (coordinator, 2026-12-25): CI of #22-#31 checked: all green (3/3). Load 2.2/4, 9 GB available.
- L2 (hilo, 2026-12-25): integration merges on `origin/main` 261678d (git rerere recorded every resolution). Conflicts per chain, i.e. what each chain hits when it lands on main after the previous ones:
  1. themes `origin/feat/2-toolbar-extras` (#4-#6): none (clean on main).
  2. shell `origin/feat/7-agent-modes` (#11-#19, #32-#36), after themes:
     - `.github/workflows/ci.yml`: gate `needs` -> kept the themes version `[checks, storybook, manager, a11y]` (full `CI gate` + `Storybook manager loads` + a11y matrix).
     - `package.json` scripts: union -> `test` = `node --test ... && vitest run` (shell) plus `test:manager` (themes).
     - `.storybook/preview.tsx`: decorators union `[WithTheme, WithA11yModes, WithLocale, WithRole]` + shell's `loaders: [mswLoader(setupMsw)]`; `initialGlobals` = themes' full set + `role: "site-admin"`.
  3. F1 `origin/feat/8-sign-in-recovery` (#14, #16, #17), after shell:
     - `src/components/molecules/index.ts`: union (Banner, MenuItem from shell + BrandHeader, OtpInput, PasswordInput).
     - `src/components/templates/index.ts` (add/add): union `AuthLayout` + `WorkspaceShell`.
     - `src/index.ts`: kept `export * from "./components/organisms"` (F1 dropped it because its base had no organisms).
  4. F2 `origin/feat/9-home-pages` (#20, #21; contains the shell head), after F1:
     - `src/components/molecules/index.ts`: union (OtpInput, PasswordInput + PendingItem, RoleBadge, SectionHeader).
  5. F3 `origin/feat/10-users-roles` (#22-#31; based on shell d5bbbd3, NOT on the shell head efda334), after F2:
     - `src/components/atoms/index.ts`: union (+Checkbox).
     - `src/components/molecules/index.ts`: union, sorted (+ConfirmDialog, Dialog, MultiSelect, ScopeSelect, ViewAsBanner).
     - `src/components/organisms/index.ts`: union (+DataTable, PermissionMatrix/setCell, `Rail/appIcon`) and DROPPED the `BottomBar` export: the shell head deleted `organisms/BottomBar` (77f51b6) while F3's older base still exported it. F3 should rebase on the shell head before landing.
- L3 (hilo, 2026-12-25): checks on the integrated tree (`hilo run --`). First run: lint OK; typecheck 20 errors; unit 12 failed / 223. Both causes are integration-only (each chain head typechecks and tests green alone), fixed on this branch only:
  - F3 vs shell (de5f1aa): `src/components/pages/access/AccessFrame.tsx` (F3, from #22) still used the pre-#32 shell API (`runningTasks`, `agentState`, `bottomBar` copy, old `TopBarCopy`/`AgentPanelCopy`) -> `copy.changesets is not a function` in every F3 page test. Now uses `useWorkspaceCopy()` (`src/docs/workspace-copy.ts`, shell head), `runningJobs`, `unreadNotifications`, `mode`/`onToggleMode`, `defaultAgentMode="closed"`, like F2's HomePage. F3 (#22-#31) must do this when it rebases on the shell head.
  - F1/F3 vs F2 (4fcfbe9): F2's HomePage test imports `.storybook/preview`, which activates msw-storybook-addon's CSF augmentation (`parameters.msw?: MswParameter`); then `X.parameters.msw.handlers` fails tsc in F1 `SignInFlow.test.tsx` (#16) and F3 Audit/RecordGroups/RoleEditor/UsersAndAccessFlow/ViewAs tests. `answerWith` now takes `parameters.msw` and reads `.handlers` through a cast (F2's own pattern). F1 hits it if it lands after F2; F3 always.
  - Rerun: lint 0, typecheck 0, node:test 1309 pass, vitest 235/235.
  - Headless Chromium on alebak727 lacked system libs (libatk, libgbm, libasound, X libs); extracted with `apt-get download` + `dpkg -x` into `/tmp/pwlibs` and used via `LD_LIBRARY_PATH` (no sudo, no system change).
- L4 (coordinator, owner decision, 2026-12-25 19:16), verbatim: "Coordinador: decisión del owner (agregala verbatim en ## Log): además de Tailscale, la rama review/all-open se despliega como segundo Storybook fijo en el Dokploy de alebak727 (sb-flexweb-ui-review.alebak.dev, auto-deploy en push a review/all-open). Así que cuando la integración pase los checks: git push -u origin review/all-open (nunca a main ni force push) y avisame con hilo ask; la app de Dokploy la creo yo. Si después cambian las cadenas, re-mergealas y pusheá. Hablame siempre en español."
- L5 (hilo, 2026-12-25): a11y on the integrated tree. Every failure was `scrollable-region-focusable` (serious) in the themes `light+extras` mode (#6 text size/density) combined with shell/F3 scroll containers that no chain alone exercises: Page stories/Mobile, AgentCanvas/Mobile, AgentPanel/Mobile (TableCard inside), PermissionMatrix/Read Only, WorkspaceShell Mobile/Mobile Drawer Open/Agent Lead Mobile/Agent Working, Users and access Audit/Empty, Users/No permission (editor), View as/Empty. Fixed on this branch only (827f1c6, c5d2105), following F3's `EffectivePermissions` pattern: `tabIndex={0}` (+ `role="region"` and a name where none existed) on `src/docs/viewports.tsx` frame, `TableCard`, `DataTable`, `PermissionMatrix` wrappers, `AgentCanvas` body, `AgentMessages` list and the `WorkspaceShell` `<main>`. Shell (#11-#36) and F3 (#22-#31) need the same when they land after themes. vitest 235/235 after the fix; a11y `flexweb` 1830/1830, manager 5/5, headless 6199 0 console errors. Owner/coordinator decision: only family `flexweb` (which carries the extras mode) re-run locally; the other 11 families rely on each chain's CI.
