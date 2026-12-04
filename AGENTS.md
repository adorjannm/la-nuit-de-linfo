# AGENTS.md — MUSEUM 2046

Shared root instructions for Claude Code, Codex and human contributors. Keep this file short; read only task-relevant sections of `PRODUCT_SPEC.md` and `TECHNICAL_SPEC.md`. Do not bulk-load every doc, but do use the repo skills and MCP servers whenever they fit the task (see "Skills and MCP"). For Claude Code, the team may add a tiny `CLAUDE.md` containing `@AGENTS.md` to import these instructions; do not duplicate them. This file is instructions, not a feature backlog or an implemented Claude skill.

## Mission

Build an English, elegant hybrid 2.5D virtual museum for La Nuit de l'Info 2026. Seven people, fourteen hours. Immersion first; six distinct galleries, each with 4 items (3 past 2006–2025, 1 present 2026), and a speculative 2046. AURA is a human-like holographic curator. After all six galleries, in the Decision Chamber the visitor erases exactly one item per gallery from the timeline; the six erasures select a fixed, pre-written 2046 shown in the Hall of Tomorrow and compared with AURA's original 2046. Personalized future artifacts and printable letter. No accounts, backend, database or proprietary runtime AI.

## Current design decision (2026-12-04): read first

The Decision Chamber was redesigned. **`docs/decision-chamber.md` is the source of truth** for the Decision Chamber, futures and Hall of Tomorrow, and overrides the credits/budget/tiers/dilemmas/strategies still described in `PRODUCT_SPEC.md`, `TECHNICAL_SPEC.md` and `src/domain/`. Do not reintroduce credits or dilemmas. Until the code and specs are migrated (through OpenSpec), flag any conflict to your supervising dev instead of following the old version.

## Sources of truth

- `PRODUCT_SPEC.md`: user experience, scope, acceptance and partner requirements.
- `TECHNICAL_SPEC.md`: routes, shared types, state API, stack, ownership, tests.
- `README.md`: commands, shared contract modules and store usage.
- Next.js 16.5 differs from older training data: read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code.
- Actual code and committed lockfile define installed versions. If code conflicts with specs, flag it to your supervising dev; do not silently change contract. Latest explicit team decisions override proposed defaults; update specs with agreement.
- Selected challenges: Mascotte d'antan, Ctrl+Alt+Lab, Bug dans la matrice, GreenSkill, Data Detective. Team Mekk & Co. is registered for all five (checked 2026-12-03, #10) and registration is closed. Never silently substitute a challenge or claim compliance.

## Non-negotiables

1. Next.js App Router, strict TypeScript, static export to Vercel, local assets, no required server services. Preserve direct URL and static build support. Client-only storage/WebGL must hydrate safely.
2. Reuse one gallery template. Keep UI, content, pure domain functions and persisted state separate. Do not fork shared types. Use stable IDs from `domain/constants.ts`.
3. Mouse/touch click-to-move and drag-to-look plus full accessible equivalent. Keyboard, mobile, reduced motion, focus and meaningful text alternatives. No core feature gated by WebGL, sound or AI. If spatial slice fails by hour 3, simplify to CSS perspective.
4. Decision Chamber per `docs/decision-chamber.md`: exactly one erased item per gallery (six in total), confirmed before the Hall. Derived deterministic outcomes from fixed authored futures, Hall and letter locked until six galleries are visited and the erasures confirmed. Persist only validated inputs; no fabricated scientific predictions or false facts.
5. Use open-source dependencies and only verified openly licensed downloaded assets. Record author, exact source URL, license/version and modifications in asset registry; respect attribution and share-alike. No hotlinked/unverified media, generated production images, proprietary APIs, invented references, secrets or telemetry. Clearly label simulated sensor data and fictional 2046 scenarios. Original code/interface geometry allowed.
6. Scope discipline: no full walking physics, auth, multiplayer, backend, advanced AI/animation or speculative extra frameworks. Stop feature work at hour 10. Protect the working museum.

## Autonomy (overnight hackathon)

Teammates are busy, asleep or heads-down; waiting on them stalls the night. Default to acting.

- Your supervising dev is your only decision-maker. For a genuine choice (scope, UX direction, contract change, touching another owner's area), ask them with a short recommended option, not an open question. Do not block on other devs.
- For routine choices (naming, file layout, component structure, copy wording, test approach), pick the sensible default, proceed, and list it in the handoff.
- Minimize cross-dev dependencies: build against the existing shared types/store; if a needed interface is missing, add a local typed adapter, stub or fixture in your own files and mark it `// TODO(integration):`. Do not wait for another workstream to land first.
- If you are blocked, switch to the next unblocked part of your task (tests, accessibility, content, polish) and report the blocker; do not idle or guess at someone else's intent.
- Prefer self-contained vertical slices that merge cleanly on their own over coordinated multi-owner changes.

## Skills and MCP

Use these proactively; they are installed for a reason. Check `/skills` and `/mcp` if unsure what is available; `npm run setup` installs the repo skills and OpenSpec.

- **Context7 MCP**: fetch current docs before writing library-specific code (Next.js 16.5, React, Three.js, Vitest, Playwright, etc.); do not rely on memory for APIs.
- **Context Mode MCP**: search long test, build or lint logs and return only the relevant failures instead of dumping them.
- **OpenSpec skills** (`openspec`, `openspec-propose`, `openspec-apply-change`, `openspec-update-change`, `openspec-sync-specs`, `openspec-archive-change`, `openspec-explore`; committed in `.claude/skills/` and `.agents/skills/`): required for every change, see "Working protocol".
- **`frontend-design`** and **`web-design-guidelines`**: building or reviewing any UI, accessibility and visual polish.
- **`systematic-debugging`**: any bug or failing test, before proposing a fix.
- **`verification-before-completion`**: before claiming done, committing or opening a PR.
- **`requesting-code-review`**: before merging a feature.
- **`using-git-worktrees`**: isolate parallel work.
- Subagents: delegate broad codebase searches or independent parallel subtasks to keep your own context focused.

If an MCP server fails to connect, tell your supervising dev and continue without it.

## Working protocol

Before editing: inspect `git status`, relevant files, task owner and interfaces. Read only the sections relevant to the task. State a brief plan and identify integration dependencies; resolve them yourself where possible (see "Autonomy"). Implement the smallest complete vertical slice, then polish. Use existing components/tokens and real typed data. Avoid unrelated formatting, dependency churn, broad refactors and duplicate state. Add focused tests for changed logic. Run available checks; report what passed, failed or was not run. Never fake execution, benchmark numbers, citations, asset licenses or completion.

OpenSpec is mandatory from now on. Every feature, behavior change or contract change starts as an OpenSpec change in `openspec/changes/<owner>-<short-task>/` (`openspec-propose`) with proposal, delta specs, a testable acceptance criterion and tasks, committed in the task's PR. Implement from its `tasks.md` (`openspec-apply-change`), ticking tasks as you go; revise it with `openspec-update-change` when scope shifts instead of drifting from it. Run `npx openspec validate <change>` before marking the PR ready. After merge, archive it (`openspec-archive-change`) so `openspec/specs/` stays the current truth. Only typo, copy-only, dependency-bump or pure test/CI fixes may skip OpenSpec; say so in the PR.

PR flow for every task:
1. Start a new branch `feat/<owner>-<short-task>` from the latest `origin/main` (or assigned worktree). Never commit directly to `main`.
2. Push early and open a **draft** PR (`gh pr create --draft`) as soon as there is a first commit; keep pushing small commits to it.
3. When the task is complete and checks pass (`verification-before-completion`), fill in the PR description with the handoff report, then mark it ready (`gh pr ready`).
4. Request merge from `adorjannm` (`gh pr edit --add-reviewer adorjannm`). Do not merge your own PR or enable auto-merge; `adorjannm` merges.

Never overwrite someone else's changes, force push, reset shared branches, auto-merge unresolved conflicts, or commit secrets. Prefer not to edit another owner's files; when a small edit there is the simplest unblocker, get your supervising dev's OK, keep it minimal and call it out in the PR so the owner can review asynchronously. D1 owns root config, dependencies/lockfile and shared store; contract changes still need D1 (and D7 for domain) review before merge, but you may open the PR without waiting. Commit small, reviewable changes and get them merged early. Integrator resolves cross-feature changes. No destructive commands or external publication without team authorization.

## Workstreams

"Coordinate with" means notify via PR or handoff, not wait for approval, unless a shared contract changes.

| Owner | Owns | Coordinate with |
|---|---|---|
| D1 | scaffold, shared types/store, CI/deploy, GreenSkill | D7 for contracts; all for integration |
| D2 | design tokens, entrance, atrium/map/navigation | D3 for room shell and palette |
| D3 | reusable room, camera, stations, panels, accessible mode | D2, D4, D5/D6 |
| D4 | AURA visual, dialogue, preferences, mascot evidence | D1/D3/D7 for events |
| D5 | Planet + Essentials content, GAIA-46, evidence inspector | D3/D6, D1 for persistence |
| D6 | four remaining galleries, conditional anomalies | D5 for sources/assets; D3 for schema |
| D7 | Decision Chamber erase logic, pure outcome logic, Hall, letter | D1/D3/D4 |

Use assigned owner/task; do not implement every row in parallel from one prompt. D5/D6 split source and asset entries into separate files if contention occurs. D1 reviews shared contract changes before merge. Other contributors help content/licensing once their features stabilize.

## Validation

After scaffold, use `npm ci`, `npm run dev`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e` as relevant. Full integration gate: `npm run check` then browser smoke tests against exported `out/`. Do not remove lint/type checks to make builds pass. For accessibility use actual buttons/links, keyboard focus, dialog escape/restore, contrast and reduced motion. For performance lazy load scene/assets, clean up timers/listeners and pause hidden work; no unnecessary dependencies or render loops. Test storage-disabled, refresh, direct locked future URLs and mobile. Document challenge demo steps in `docs/challenges/`; only claim measured improvements with reproducible evidence.

## Deadlines

Hour 1 contracts/scaffold; hour 3 one polished gallery end-to-end or switch renderer; hour 6 reusable museum works; hour 8 core integrated; hour 10 feature freeze; hour 12 QA and challenge evidence; hour 13 deployed verification; hour 14 submission. Extra media and optional anomalies are cut before core content/accessibility. Challenge registration is confirmed and closed (#10), so the selection is final.

## Handoff format

At task completion, report concisely:
- Implemented behavior and changed files.
- Tests/commands actually executed with results.
- Known limitations, missing assets/sources, blockers and next integration steps (including any `TODO(integration)` stubs).
- Decisions you made autonomously, and any deviation from specs that requires approval.

Do not claim the application is finished until the release criteria are met. Do not promise future background work.
