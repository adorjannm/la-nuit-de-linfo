# AGENTS.md — MUSEUM 2046

Shared root instructions for Claude Code, Codex and human contributors. Keep this file short; read only task-relevant sections of `PRODUCT_SPEC.md` and `TECHNICAL_SPEC.md`. Do not load all docs, skills or MCP servers by default. For Claude Code, the team may add a tiny `CLAUDE.md` containing `@AGENTS.md` to import these instructions; do not duplicate them. This file is instructions, not a feature backlog or an implemented Claude skill.

## Mission

Build an English, elegant hybrid 2.5D virtual museum for La Nuit de l'Info 2026. Seven people, fourteen hours. Immersion first; six distinct galleries covering past (2006–2025), present (2026) and speculative 2046. AURA is a human-like holographic curator. Visitors distribute 100 fictional credits and select one strategy per gallery, unlocking the Hall of Tomorrow only after all six are completed. Personalized future artifacts and printable letter. No accounts, backend, database or proprietary runtime AI.

## Sources of truth

- `PRODUCT_SPEC.md`: user experience, scope, acceptance and partner requirements.
- `TECHNICAL_SPEC.md`: routes, shared types, state API, stack, ownership, tests.
- `README.md`: commands, shared contract modules and store usage.
- Next.js 16.5 differs from older training data: read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code.
- Actual code and committed lockfile define installed versions. If code conflicts with specs, flag it; do not silently change contract. Latest explicit team decisions override proposed defaults; update specs with agreement.
- Selected challenges: Mascotte d'antan, Ctrl+Alt+Lab, Bug dans la matrice (registration unverified), GreenSkill, Data Detective. Never silently substitute or claim registration/compliance.

## Non-negotiables

1. Next.js App Router, strict TypeScript, static export to Vercel, local assets, no required server services. Preserve direct URL and static build support. Client-only storage/WebGL must hydrate safely.
2. Reuse one gallery template. Keep UI, content, pure domain functions and persisted state separate. Do not fork shared types. Use stable IDs from `domain/constants.ts`.
3. Mouse/touch click-to-move and drag-to-look plus full accessible equivalent. Keyboard, mobile, reduced motion, focus and meaningful text alternatives. No core feature gated by WebGL, sound or AI. If spatial slice fails by hour 3, simplify to CSS perspective.
4. Budget 100, nonnegative 5-credit steps, no overspend. Completion = three opened stations + submitted strategy. Derived deterministic outcomes, Hall and letter locked until six completed. Persist only validated inputs; no fabricated scientific predictions or false facts.
5. Use open-source dependencies and only verified openly licensed downloaded assets. Record author, exact source URL, license/version and modifications in asset registry; respect attribution and share-alike. No hotlinked/unverified media, generated production images, proprietary APIs, invented references, secrets or telemetry. Clearly label simulated sensor data and fictional 2046 scenarios. Original code/interface geometry allowed.
6. Scope discipline: no full walking physics, auth, multiplayer, backend, advanced AI/animation or speculative extra frameworks. Stop feature work at hour 10. Protect the working museum.

## Working protocol

Before editing: inspect `git status`, relevant files, task owner and interfaces. Read only the sections relevant to the task. State a brief plan and identify integration dependencies. Implement the smallest complete vertical slice, then polish. Use existing components/tokens and real typed data. Avoid unrelated formatting, dependency churn, broad refactors and duplicate state. Add focused tests for changed logic. Run available checks; report what passed, failed or was not run. Never fake execution, benchmark numbers, citations, asset licenses or completion.

Use branch `feat/<owner>-<short-task>` from current main (or assigned worktree). Never overwrite someone else's changes, force push, reset shared branches, auto-merge unresolved conflicts, or commit secrets. Do not edit another owner's file without coordination. D1 owns root config, dependencies/lockfile and shared store; coordinate domain contracts with D7. Commit small, reviewable changes and merge early through PRs. Integrator resolves cross-feature changes. No destructive commands or external publication without team authorization.

## Workstreams

| Owner | Owns | Coordinate with |
|---|---|---|
| D1 | scaffold, shared types/store, CI/deploy, GreenSkill | D7 for contracts; all for integration |
| D2 | design tokens, entrance, atrium/map/navigation | D3 for room shell and palette |
| D3 | reusable room, camera, stations, panels, accessible mode | D2, D4, D5/D6 |
| D4 | AURA visual, dialogue, preferences, mascot evidence | D1/D3/D7 for events |
| D5 | Planet + Essentials content, GAIA-46, evidence inspector | D3/D6, D1 for persistence |
| D6 | four remaining galleries, conditional anomalies | D5 for sources/assets; D3 for schema |
| D7 | budget/dilemmas, pure outcome logic, Hall, letter | D1/D3/D4 |

Use assigned owner/task; do not implement every row in parallel from one prompt. D5/D6 split source and asset entries into separate files if contention occurs. D1 reviews shared contract changes before merge. Other contributors help content/licensing once their features stabilize.

## Validation

After scaffold, use `npm ci`, `npm run dev`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e` as relevant. Full integration gate: `npm run check` then browser smoke tests against exported `out/`. Do not remove lint/type checks to make builds pass. For accessibility use actual buttons/links, keyboard focus, dialog escape/restore, contrast and reduced motion. For performance lazy load scene/assets, clean up timers/listeners and pause hidden work; no unnecessary dependencies or render loops. Test storage-disabled, refresh, direct locked future URLs and mobile. Document challenge demo steps in `docs/challenges/`; only claim measured improvements with reproducible evidence.

## Deadlines

Hour 1 contracts/scaffold; hour 3 one polished gallery end-to-end or switch renderer; hour 6 reusable museum works; hour 8 core integrated; hour 10 feature freeze; hour 12 QA and challenge evidence; hour 13 deployed verification; hour 14 submission. Extra media and optional anomalies are cut before core content/accessibility. Bug dans la matrice availability must be checked by a human immediately; if unavailable, defer replacement to team decision.

## Handoff format

At task completion, report concisely:
- Implemented behavior and changed files.
- Tests/commands actually executed with results.
- Known limitations, missing assets/sources, blockers and next integration steps.
- Any deviation from specs that requires approval.

Do not claim the application is finished until the release criteria are met. Do not promise future background work.
