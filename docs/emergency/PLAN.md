# MUSEUM 2046 — emergency execution plan

Branch `last_minute_emergency`. Deadline **Fri 4 Dec 08:01**. Feature freeze **07:00**.
This file is the source of truth on this branch and on every `lme/*` branch.

## 0. Rules for every agent (read this section, then only what your issue names)

1. **Your task is your GitHub issue** (`gh issue view <n>`). It lists what you own, what to build,
   and how it is accepted. Build exactly that. If something is missing, decide, note it in the PR.
2. **Workflow**
   ```bash
   bash scripts/lme-worktree.sh <issue> <slug>     # prints your worktree path: ../wt/<slug>
   cd <that path>                                  # branch lme/<issue>-<slug>, from origin/last_minute_emergency
   # ...work, commit small...
   bash scripts/lme-check.sh                       # typegen, typecheck, lint, unit: all must print PASS
   git push -u origin lme/<issue>-<slug>
   gh pr create --base last_minute_emergency --title "<what it does> (#<issue>)" --body "Closes #<issue> ..."
   ```
   Do not merge your own PR. Never touch `main`. Never force-push. No OpenSpec.
3. **File ownership is strict.** Edit only the files your issue lists under *Owns*. Everything
   else is read-only for you. Need a change elsewhere? Write it under "Needs from lead" in the PR
   and use a local adapter meanwhile. This is what keeps twenty parallel branches conflict-free.
4. **The worktree shares `node_modules` through a junction.** Never delete `node_modules`, never run
   `git clean`, never remove a worktree, never run `npm install`/`npm ci`. Dependencies and the
   lockfile belong to the lead.
5. **Free and open only.** No downloaded images, models, sounds or fonts. Everything is procedural
   (geometry, canvas textures, shaders, WebAudio) or already in the repo. No network requests at runtime.
6. **See what you build.** In your worktree: `LME_WT=1 npx next dev -p <port from your issue>` (run
   it in the background), then `node scripts/lme-shot.mjs "<url>" shot.png` and look at the PNG.
   Use your own script-launched browser, never the shared Playwright MCP browser: other agents
   are using it. Stop your server when done:
   `netstat -ano | grep ":<port> " | awk '{print $5}' | sort -u | xargs -r -I{} taskkill //PID {} //F`
7. **Spend tokens like money.** Read only the files your issue names. Do not explore the old site.
   Do not print logs: the scripts print tails. Do not re-read files you wrote. Look up library APIs
   with Context7 when unsure instead of guessing (next 16.5, react 19.3, three 0.187,
   @react-three/fiber 9.8, drei 10.7, @react-three/postprocessing 3.2, zustand 5.1, motion 14).
   Final answer: the short handoff your prompt asks for, nothing else.
8. **Quality bar.** Strict TypeScript, no `any`, no eslint-disable. No allocations in `useFrame`
   (reuse vectors). Dispose what you create. Everything interactive works with keyboard and has a
   text alternative. Honour `reducedMotion`. English copy, no placeholder text left behind.

## 1. The product

A first-person 3D museum tour in the browser, one continuous building, at `/`.
The visitor moves by selecting glowing floor markers or exhibits; the camera walks there.

1. **Entrance.** Spawn facing a tall hologram: what the museum is, how to move, what the gates ask.
2. **Seven themed rooms**, in order: Planet (Where we live), Society (How we live together),
   Health (How we live better), Technology (What we create), Culture (Who we are),
   Exploration (Where we go next), Sports (The essence of life).
   Each shows **four real achievements from 2006–2026**: two "past" bays (2006–2015) near the
   entry, two "present" bays (2016–2026) deeper in. The floor is a timeline: walking in is
   walking toward today; the sealed gate at the far end is the way to the future.
3. **The decision.** The gate opens only when the visitor **erases one of the four** achievements.
   Every erasure ripples into several topics (an erased Society item can hurt Health, etc.).
   Decisions are final for the visit.
4. **Hall of Tomorrow.** The one bright room. Seven steles on a ring, one per topic, each comparing
   **the 2046 the traveller witnessed** (fixed) with **the 2046 the visitor made** (computed).
   The core shows both timelines and names the visitor's timeline. An audit desk explains the maths.
5. **Gift shop.** Souvenirs from the visitor's own 2046, a guestbook (review), and the exit:
   thank-you, review prompt, restart.

Both 2046s are fiction and labelled so. The 2006–2026 exhibits are real and sourced.

## 2. Architecture

Next.js 16.5 static export, React 19, R3F 9 + drei 10 + three 0.187, zustand 5. One `<Canvas>`,
one route (`/`). The older six-gallery site (`/museum`, `/council`, `/future`, `/challenges`, …)
stays in the repo untouched; do not link to it except where an issue says so.

```
src/features/tour/
  contracts.ts        every shared type                      (lead · read-only)
  layout.ts           room sizes, bays, waypoints, world z   (lead · read-only)
  theme.ts            colours and mood per room              (lead · read-only)
  state/tour-store.ts the only store; movement protocol      (lead · read-only)
  domain/future.ts    decision engine: computeFuture()       (issue: domain)
  content/<topic>.ts  the seven rooms' content               (issues: content)
  content/museum.ts   museum-wide copy                       (issue: content sports+museum)
  scene/**            canvas, camera, navigation, lighting   (issue: engine)
  tour-experience.tsx page root: canvas + HUD                (issue: engine)
  kit/**              materials, shells, plinths, portals    (issue: kit)
  rooms/index.tsx     ROOMS registry                         (issue: kit)
  rooms/lights.ts     light specs per room                   (issue: kit)
  rooms/exhibits/<topic>.tsx  four 3D pieces + decor         (wave 2: one issue per topic)
  hud/**              every HTML overlay                     (issue: hud; wave 2 issues add files)
  extras/**           side-challenge props inside rooms      (wave 2)
```

**Coordinates.** Room-local metres: x across (−left, +right walking in), y up, z from 0 at the
entry door to −depth at the exit door. Rooms chain along −Z; `roomOriginZ(room)` is the offset.
A room draws its own box plus **its exit portal** (the tunnel from z = −depth to −depth − 2 and
the gate leaves). Doorways are centred on x = 0, 3.2 wide, 3.8 high.

**Who draws what.**
- *Engine*: canvas, camera, walking, drag-to-look, floor markers and click targets for every
  waypoint, which rooms are mounted, fog and background per room, the environment map,
  post-processing, the **light rig** (a constant number of real lights, re-aimed per room from
  `rooms/lights.ts`: rooms never mount real lights, so shaders never recompile at a doorway).
- *Rooms / kit*: everything visible inside a room, as meshes: architecture, emissive fixtures,
  plinths, labels, gate leaves (open when `isGateOpen(room, deletions)`), exhibit pieces.
- *HUD*: every word the visitor reads in detail. 3D carries atmosphere, titles, years; the HUD
  carries stories, decisions and comparisons, accessibly.

**Store protocol** (`state/tour-store.ts`, read its header): `requestMove(to)` → engine walks →
`arrive(at)`; arriving at a door continues into the next room; `teleport(to)` jumps;
`erase(topic, itemId)` once per topic; `openOverlay(name)`. The engine, rooms and HUD never call
each other: they read and write the store.

**Debug URL parameters** (engine implements; everyone uses them for screenshots):
`?at=<room>:<waypoint>` jump there · `?demo=1` pre-decide every room so all are reachable ·
`?q=high|low` force the quality tier. Example: `/?demo=1&at=hall:core&q=high`.

**Test hooks** on the stage root: `data-testid="tour-stage"`, `data-room`, `data-waypoint`,
`data-moving`, `data-quality`, `data-scene` (`loading|ready|unavailable`). `window.__tourStore`.

## 3. Art direction

*A museum at night that ends in daylight.* Dark polished stone, brass lines, warm spots on the
pieces; each room owns one accent colour (see `theme.ts`) used for its light strips, holograms and
HUD accent. The Hall of Tomorrow is the only bright room: ivory, gold, an oculus of daylight.

- **Real materials, not neon soup.** PBR stone, metal and glass; reflections from the environment
  map; one accent colour per room, used sparingly. Glow comes from emissive meshes plus bloom.
- **Holograms** are the museum's voice: thin, layered, slightly unstable light. Witnessed 2046 is
  always cyan `#6fd6ff`; the visitor's 2046 is always amber `#ffb14a`.
- **Type.** `Bricolage Grotesque Variable` for everything new (display tight and heavy, text
  regular); the existing serif only for the museum's name. Big numerals for years.
- **HUD** is glass over the scene: dark translucent panels, hairline borders, generous type,
  never more than one panel competing with the view. No dashboard clutter, no emoji.
- **Motion.** Slow and weighty: 600–900 ms eases, a walking head-bob, gates that slide. Nothing
  loops fast. With reduced motion: cuts and fades only.
- **An erased exhibit leaves a trace**: empty mounts, a ghost outline, a flicker. Loss must be felt.

## 4. Definition of done (every PR)

`scripts/lme-check.sh` all PASS · you looked at screenshots of your work (desktop and `--mobile`)
· keyboard reaches everything you added · reduced motion honoured · no console errors ·
only owned files changed · PR body: what it does, how to see it (URL), what is not done.

## 5. Phases

| When | Phase | What |
|---|---|---|
| 04:50–05:10 | Spine | contracts, layout, store, placeholders, plan, issues (lead) |
| 05:10–05:40 | Wave 1 | engine · kit and rooms · HUD · domain and tests · content ×4 |
| 05:40–05:50 | Integrate 1 | review, merge, full build, walk the skeleton end to end |
| 05:50–06:35 | Wave 2 | exhibit art ×7 · entrance · hall · shop · mascot · glitches · device · audit · audio · a11y · e2e |
| 06:35–06:50 | Integrate 2 | review, merge, build, e2e |
| 06:50–07:25 | QA | testers on Chromium, Firefox, WebKit, mobile; fix wave; polish |
| 07:25–07:45 | Ship | docs, credits, final build, PR to main (the supervising dev merges) |

## 6. QA matrix (wave QA)

Browsers: Chromium, Firefox, WebKit · desktop 1440×810, laptop 1280×720, phone portrait and
landscape. Scenarios: full visit start to finish · every room's four exhibits · every decision ·
refresh mid-visit · going back through doors · sealed gate refused · restart · storage blocked ·
WebGL unavailable · reduced motion · keyboard only · screen-reader names · 200 % zoom ·
slow device (lite tier) · direct load of every old route still works.

## 7. Risks and cut order

Cut from the bottom when time runs out: audio → audit desk → device twin in 3D → shop souvenirs →
per-room decor → post-processing. Never cut: walking the ten rooms, four exhibits per room,
the seven decisions with ripples, the Hall comparison, review and restart, keyboard access.
