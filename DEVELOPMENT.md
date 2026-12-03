# Developing the hackathon webapp

1. Clone the repo with Git. From its root run `bash scripts/bootstrap.sh` on Linux/macOS or `.\scripts\bootstrap.ps1` in Windows PowerShell.
2. The first teammate to bootstrap commits the npm lockfile, generated skills, skill lockfile and OpenSpec workspace for the other six to pull.
3. Start with `npm run claude` or `npm run codex` (use `npm.cmd` if PowerShell blocks npm). Sign in and trust this checkout when prompted.
4. Check `/mcp` for Context Mode and Context7. Ask Context Mode to search long test logs and return the relevant failures. Check `/skills` for repo skills.
5. Claim one demoable user flow and a reviewer. Use `using-git-worktrees` for a feature branch, then bootstrap the new worktree before starting its agent.
6. Ask OpenSpec to propose the change with a testable acceptance criterion. Agree on shared routes and data shapes with the teammates who consume them.
7. Ask the agent to apply the proposal. Use Context7 for the installed library version and `frontend-design` to build the UI.
8. Start the webapp, then run `npx playwright-cli open <local-url> --browser=firefox` and `npx playwright-cli snapshot`. Exercise the user flow and close with `npx playwright-cli close`.
9. Use `web-design-guidelines` for keyboard and mobile checks. Use `systematic-debugging` to reproduce failures before changing code.
10. Use `verification-before-completion`, run the app checks and `npx openspec validate --all --strict`, then attach the results to the PR.
11. Use `requesting-code-review` and tag the teammate who owns the adjacent flow. After review, archive the completed OpenSpec change and merge.
