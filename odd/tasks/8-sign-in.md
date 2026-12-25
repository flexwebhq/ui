# 8 — Pages: F1 Entrar (sign-in flow)

GitHub: flexwebhq/ui#8 · Branch: `feat/8-sign-in` (based on `feat/7-state-molecules`, PR #12, chained on #11) · Worktree: `/data/Projects/flexwebhq/ui-worktrees/8-sign-in`.
Repo rules: `AGENTS.md` (review over Tailscale on port 6108). Read until `## Log`.

## Specs

S1. Issue #8, verbatim:

Title: Pages: F1 Entrar (login, second factor, recovery, invitation)

Linear: FLX-63
Depends on: the #7 (Workspace shell organisms) issue, only for the logged-in landing; the auth screens do not need it.

## Why
F1 "Entrar a Flexweb": everyone signs in and lands on the home that fits their role. Identity rules (approved ACL proposal 1.8): users are independent per site; email/username are unique and verified; sign-up and recovery **never reveal whether an account exists** (an email is sent instead); a phone is never unique (after the code is verified an **account selector** is shown if several accounts share it); 2FA is **optional**, passkeys or authenticator apps preferred, SMS/WhatsApp only as fallback.

## Scope
Page stories under `05 Pages/Auth`:
- **Login** (email/username + password, passkey button, Google linking hint), **Second factor** (authenticator code, passkey, SMS fallback), **Recover password** (identical confirmation whether or not the account exists), **Accept invitation** (first sign-in, set password), **Session expired**, plus the **account selector** shown after verifying a shared phone number.
- Variants: ICYP brand (logo, name, accent) and the default Flexweb brand.
- States per screen: empty, loading, data, error (wrong password, rate limit), no permission (invalid or expired invitation/link).
- Mobile, tablet, desktop (centered card; brand panel on desktop).
- Missing components: form field, password input (show/hide), OTP input, brand header, divider with text, alert, account-selector item, text link. Reuse Button, Input, Heading, Text, Icon.
- A `play` interaction: login, 2FA, landing on "Inicio" (F2) with fixtures.
- Data: MSW + typed fixtures (ICYP users: admin, salesperson, manager, external client).
- Copy es/en.

## Out of scope
- Real authentication, passkey ceremonies, rate-limit logic.
- Platform-account login for agency staff (later).

## Done when
- All screens above render in every state, role-neutral, in light/dark, es/en and three viewports; a11y passes; the `play` flow passes.
- [ ] Follow-up: validate fixtures against the `spec` JSON Schemas once the identity schema lands (flexwebhq/spec#2).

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

S3. Reuse the story infrastructure of #7 (MSW per-story handlers, `src/fixtures/`, useCopy/useLocale, Role toolbar, viewport presets, FormField, Alert/Skeleton/EmptyState). Never duplicate it; if something is missing in that infra, ask the coordinator with `hilo ask` (the #7 hilo owns it). The logged-in landing ("Inicio", F2) needs the shell template of #7: until it exists, land on a placeholder and leave a checkbox.

S4. Your PR's base is `feat/7-state-molecules` (PR #12). When #11/#12 merge, rebase onto `main` (merge, not force push, if the guard blocks force push) and retarget the PR. Small PRs (~400 authored lines).

## Tasks

- [x] T1 (S1, S3) Auth pages (05 Pages): Login, Second factor, Recover password, Accept invitation, Session expired, Account selector; es/en; light/dark; mobile/tablet/desktop.
- [x] T2 (S1) `play` interaction: login → 2FA → landing.
- [x] T3 PR(s) with `Closes #8`, Tailscale URL, CI green (`CI gate`), no merge.

Chained PRs (S4, ~400 authored lines each, mostly tests and stories):
- PR A `feat/8-sign-in` (base `feat/7-state-molecules`): atoms TextLink, Divider; molecules PasswordInput, OtpInput, BrandHeader, AccountOption; template AuthLayout.
- PR B `feat/8-sign-in-pages` (on A): auth fixtures + handlers, pages Login, Second factor, Account selector, Sign-in flow (`play`: login → 2FA → landing). T1 part, T2.
- PR C `feat/8-sign-in-recovery` (on B): pages Recover password, Accept invitation, Session expired. `Closes #8`.
- [ ] Landing "Inicio" is a placeholder until #7's Workspace shell template exists (S3); swap it then.

## Log

- L1 (coordinator, 2026-12-13): launched on top of #7's PR #12 as soon as the story infra was pushed.
- L2 (hilo, 2026-12-13): decisions. (a) Pages are views with a `status` prop so every state is a deterministic story for the a11y run; the Sign-in flow story is the container that talks to MSW (login, second factor, session) and carries the `play`. (b) The `play` is also run in Vitest through portable stories (`composeStories(...).run()`), with `fetch` answered by the story's own MSW handlers, so CI fails if the flow breaks. (c) Brand variants use the existing brand layer (`data-brand` + `--brand-accent*` on <html>, src/styles/brand.css) from a story decorator; ICYP's AA-safe inks live in its typed brand fixture. (d) Page copy comes from `useCopy` (demo pages); atoms, molecules and the template take text as props. (e) The OTP input is one `one-time-code` field (not six boxes) for screen readers and autofill.
- L3 (hilo, 2026-12-13): evidence. PR A #14 (`15c10b1`), PR B #16 (`d99fada`), PR C #17 (`e9c1b8f`, `Closes #8`). Local: lint, typecheck, `npm test` (node:test 148, Vitest 59) green; a11y (Playwright image) PR A 292/292, PR B 428/428, PR C 136 stories × 2 modes × 2 languages 544/544. CI `CI gate` green on #14, #16, #17 (runs 49157101958, 49157642052, 49157645809). Review Storybook: http://albk-vm-cap-ash-01.tailfba4bc.ts.net:6108 (head of the chain).
