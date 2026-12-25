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
