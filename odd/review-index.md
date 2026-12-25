# Review index: all open ui chains (review/all-open)

Storybook: http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199 (Tailscale; built from `review/all-open`, a local integration branch, never merged).
Merge order for landing: themes -> shell -> F1 -> F2 -> F3. Toolbar: **Theme**, **Mode** (light/dark), **Variant**, **Locale** (es/en), **Role** (demo role for page stories), plus the accessibility modes (text size, motion, density, forced colors, direction).

## 1. Themes and toolbar (issue #2) — PRs #4, #5, #6

- `00 Foundations/Themes` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/00-foundations-themes--all-themes : the eleven families, light and dark, their variants.
- `00 Foundations/Colors` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/00-foundations-colors--palette : tokens per family/mode.
- Any story with the toolbar: Theme + Mode + Variant (variant appears only for families that have them, e.g. Catppuccin, Nord, Dracula) and the a11y modes (#6).
- Check: every family readable in light and dark; Variant control only when it applies; text size / reduced motion / density / forced colors / RTL behave.

## 2. Workspace shell (issue #7) — PRs #11, #12, #13, #15, #18, #19, #32, #33, #34, #35, #36

- `04 Templates/WorkspaceShell` — the whole shell:
  - http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--data (desktop with data), http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--agent-closed, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--agent-side, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--agent-lead, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--agent-working
  - states: http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--loading, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--failure, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--no-permission, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--staging-banner, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--without-crm
  - sizes: http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--tablet, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--mobile, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--mobile-drawer-open, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/04-templates-workspaceshell--agent-lead-mobile
- Organisms: `03 Organisms/TopBar` (http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-topbar--default, context chips #32), `03 Organisms/Rail` (http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-rail--desktop, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-rail--user-menu-open, #33), `03 Organisms/MetricCard` / `TableCard` (http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-metriccard--default, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-tablecard--default, #34), `03 Organisms/AgentPanel` (http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-agentpanel--conversation, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-agentpanel--empty, #35), `03 Organisms/AgentCanvas` (http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-agentcanvas--with-changes, #36), `03 Organisms/Sidebar`, `03 Organisms/WorkspaceTabs`.
- Molecules: `02 Molecules/FormField`, `Alert`, `Skeleton`, `EmptyState` (#11-#12), `MenuItem`, `Tab`, `UserChip`, `UserMenu`, `Banner` (#13).
- `00 Foundations/Page stories` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/00-foundations-page-stories--data : the page-story contract (data, loading, error, mobile) and MSW mocks.
- Check: agent modes closed/side/lead; rail collapse and avatar menu; top bar chips; responsive tablet/mobile; Role toolbar changes the visible apps.

## 3. F1 Entrar / sign-in (issue #8) — PRs #14, #16, #17

- `05 Pages/Auth/Sign-in flow` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-sign-in-flow--flow (play test: whole flow), http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-sign-in-flow--mobile
- `05 Pages/Auth/Login` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-login--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-login--empty, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-login--flexweb-brand
- `05 Pages/Auth/Second factor` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-second-factor--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-second-factor--wrong-code, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-second-factor--sms-fallback, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-second-factor--rate-limited
- `05 Pages/Auth/Account selector` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-account-selector--data
- `05 Pages/Auth/Recover password` (#17) — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-recover-password--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-recover-password--rate-limited
- `05 Pages/Auth/Accept invitation` (#17) — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-accept-invitation--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-accept-invitation--no-permission
- `05 Pages/Auth/Session expired` (#17) — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-session-expired--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-auth-session-expired--wrong-password
- Parts: `04 Templates/AuthLayout`, `02 Molecules/BrandHeader`, `OtpInput`, `PasswordInput`, `AccountOption`, `01 Atoms/Divider`, `TextLink`.
- Check: copy es/en, errors and rate limits, brand (client vs Flexweb), mobile/tablet.

## 4. F2 Inicio / home by role (issue #9) — PRs #20, #21

- `05 Pages/Home` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-home--role-switch (play test: switching role changes the home), http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-home--site-admin, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-home--editor, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-home--salesperson, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-home--external-client, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-home--external-client-account-area
- States per role: `--<role>-empty`, `--<role>-loading`, `--<role>-error`, `--<role>-no-permission`, `--<role>-mobile`, `--<role>-tablet` (e.g. http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-home--salesperson-empty).
- Parts: `03 Organisms/DashboardCard` (http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-dashboardcard--ready), `02 Molecules/PendingItem`, `RoleBadge`, `SectionHeader`.
- Check: each role sees only its cards and pending items; external client account area.

## 5. F3 Usuarios / users, roles and access (issue #10) — PRs #22-#31

- `05 Pages/Users and access/Flow` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-flow--invite-assign-view-as (play test: invite, assign Salesperson, View as)
- `Users` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-users--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-users--invite-dialog, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-users--no-permission-salesperson
- `User detail` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-user-detail--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-user-detail--deny-wins, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-user-detail--external-user
- `Roles` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-roles--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-roles--create, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-roles--copy-role
- `Permission editor` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-permission-editor--edit-and-explain, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-permission-editor--deny-and-broad, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-permission-editor--external-role
- `Record groups` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-record-groups--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-record-groups--create-north-zone
- `View as` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-view-as--reason-dialog, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-view-as--salesperson-own-clients, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-view-as--manager-team-clients
- `Audit` — http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-audit--data, http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/05-pages-users-and-access-audit--entry-detail
- Parts: `03 Organisms/DataTable`, `PermissionMatrix` (http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6199/?path=/story/03-organisms-permissionmatrix--manager), `02 Molecules/Dialog`, `ConfirmDialog`, `FilterBar`, `MultiSelect`, `ScopeSelect`, `ViewAsBanner`, `AuditEntry`, `01 Atoms/Checkbox`, `Select`, `Switch`.
- Check: deny wins, scope per grant, high-risk confirmation, View as is read-only with reason, audit retention.
- Note: on this branch the F3 pages run inside the current shell (#32-#36) thanks to an integration fix (`AccessFrame` copy/props); F3 needs the same change when it rebases on the shell head (see `odd/tasks/review-all-open.md` L2-L3).
