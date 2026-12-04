# MUSEUM 2046

MUSEUM 2046 is a museum of human achievements from 2006 to 2046 that you walk through in your browser, in first person. Seven themed rooms hold four real achievements each, and at every gate you erase one of the four, so the museum can show you what that choice costs. In the Hall of Tomorrow it compares the 2046 on record with the 2046 you made. Both 2046s are fiction and labelled so; the 2006–2026 exhibits are real and sourced.

Built for La Nuit de l'Info 2026 by Team Mekk & Co. The current description of the product is [`docs/emergency/PLAN.md`](docs/emergency/PLAN.md).

## How to visit

Open the live site: https://la-nuit-de-linfo-two.vercel.app/ (no account, and nothing is sent anywhere).

- **Mouse:** select a glowing marker on the floor, or an exhibit, and you walk there. Drag to look around.
- **Touch:** tap a marker or an exhibit. Drag to look.
- **Keyboard:** Tab to the controls, and use the arrow keys to turn your head.
- **Places:** the Places list at the bottom left is the accessible way to walk. It lists every stop in the building and takes you there, with no pointing needed.
- **Sound** is optional and can be turned off.
- **No WebGL:** if the browser cannot draw the 3D scene, the museum still works as a text version with the same content and the same decisions.

## The ten rooms, in order

1. **Entrance:** a tall hologram explains what the museum is, how to move and what the gates ask.
2. **Planet** (Where we live): four achievements for the climate and nature.
3. **Society** (How we live together): four achievements for how people connect and share.
4. **Health** (How we live better): four medical advances.
5. **Technology** (What we create): four inventions that changed daily life.
6. **Culture** (Who we are): four moments of music, film, museums and heritage.
7. **Exploration** (Where we go next): four steps into space and fundamental science.
8. **Sports** (The essence of life): four records and turning points in sport.
9. **Hall of Tomorrow:** the one bright room, with a stele per topic comparing the 2046 on record with the 2046 you made, and an audit desk that explains the arithmetic.
10. **Gift shop:** souvenirs from your own 2046, a guestbook, and the exit.

## Jury entry points

Team Mekk & Co. is registered for five partner challenges. Each link below opens the live tour at the right place (`demo=1` unlocks every room so a juror can go straight there).

| Challenge | What we built | Where to see it | Document for the jury |
|---|---|---|---|
| Bring Back a Mascot from the Past | AURA, the museum's holographic curator. She reacts to what you do, offers help that saves effort, and you choose how often she speaks | On every screen of the tour: the launcher at the bottom right. [Open the tour](https://la-nuit-de-linfo-two.vercel.app/?demo=1) | [`docs/challenges/mascot.md`](docs/challenges/mascot.md) |
| Ctrl+Alt+Lab | GAIA-46, a simulated street sensor for heat, humidity and fine particles, shown as a wall-mounted unit with a live panel | In the Planet room: open Places and select "GAIA-46 sensor". [Open the Planet room](https://la-nuit-de-linfo-two.vercel.app/?demo=1&at=planet:item-0) | [`docs/challenges/ctrl-alt-lab.md`](docs/challenges/ctrl-alt-lab.md) |
| Glitch in the Matrix | Glitches placed inside the 3D museum for visitors to find | Anywhere in the tour. [Open the tour](https://la-nuit-de-linfo-two.vercel.app/?demo=1) | [`docs/challenges/glitch-in-the-matrix.md`](docs/challenges/glitch-in-the-matrix.md). **Spoiler warning:** it gives away every answer. Read it only after you have looked for the glitches yourself. This README does not describe any of them. |
| Data Detective | The audit desk, which rebuilds the 2046 index shown on the steles, flags an inconsistent copy and a duplicated entry, and logs each decision with a reason | In the Hall of Tomorrow, at the audit desk. [Open the desk](https://la-nuit-de-linfo-two.vercel.app/?demo=1&at=hall:audit) | [`docs/challenges/data-detective.md`](docs/challenges/data-detective.md) |
| GreenSkill | `greenskill-analyser`, a Claude skill that finds wasteful code, fixes the most valuable case and measures before and after | Not in the website: it runs in Claude Code. The skill is in [`.claude/skills/greenskill-analyser/`](.claude/skills/greenskill-analyser/) | [`docs/challenges/greenskill.md`](docs/challenges/greenskill.md) |

All jury documents are indexed in [`docs/challenges/README.md`](docs/challenges/README.md). The jury hub at [`/challenges/`](https://la-nuit-de-linfo-two.vercel.app/challenges/) lists the same five entries with the official briefs; its source is `src/features/challenges/challenge-entries.ts`.

## Setup

Node 24.15+ (`.nvmrc`). Install from the lockfile.

```bash
npm ci
npx playwright install chromium   # once, for e2e
npm run dev                       # http://localhost:3000
```

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run lint` | `eslint .` |
| `npm run typecheck` | `next typegen && tsc --noEmit` |
| `npm run test` | Vitest unit tests (`src/**/*.test.ts`) |
| `npm run build` | Static export to `out/`, then `scripts/normalize-export-segments.mjs` |
| `npm run preview` | Serve `out/` on http://localhost:4173 |
| `npm run test:e2e` | Playwright (Chromium desktop and mobile) against `out/`; run `build` first |
| `npm run check` | lint, typecheck, test, build (the CI gate) |
| `npm run credits` | Regenerate `ASSET_CREDITS.md` from `src/content/assets.ts` (tests fail while it is stale) |

Debug parameters for the tour: `?at=<room>:<waypoint>` jumps to a place, `?demo=1` pre-decides every room, `?q=high|low` forces the quality tier. Example: `/?demo=1&at=hall:core&q=high`.

## Tech

- Next.js 16 App Router as a static export (`out/`), deployed on Vercel. No backend, accounts, database or runtime AI.
- React Three Fiber, drei and three.js for the scene; zustand for the one store; the HUD is plain HTML over the canvas.
- Everything is procedural: no downloaded models, images or sounds. Geometry, canvas textures, shaders and WebAudio are written in this repository. The only third-party file is the Bricolage Grotesque font, credited in [ASSET_CREDITS.md](ASSET_CREDITS.md).
- The tour lives in `src/features/tour/`. Plan, architecture and art direction: [`docs/emergency/PLAN.md`](docs/emergency/PLAN.md).

## How the night was run

The final hours were run from GitHub issues. Each issue got its own branch (`lme/<issue>-<slug>`) in its own worktree, and each branch came back as a reviewed pull request into `last_minute_emergency`. File ownership was strict, so parallel branches did not conflict.

## Deploy (Vercel)

Live: https://la-nuit-de-linfo-two.vercel.app/ (auto-deploys `main`).

Import the repo, framework preset **Next.js**, build command `npm run build`, output directory `out`. No environment variables or secrets. Any static server can host `out/`.

## Docker (GHCR)

The `Dockerfile` exports the site and serves `out/` from an unprivileged nginx on port 8080 (config in `docker/nginx.conf`). `.github/workflows/docker.yml` pushes it to `ghcr.io/adorjannm/la-nuit-de-linfo` on every push to `main` (`:latest`, `:main`, `:sha-…`), to `last_minute_emergency` (`:last_minute_emergency`) and on `v*` tags; pull requests that touch the image only build and smoke-test it (`/`, `/about` and the 404).

```sh
docker build -t museum-2046 .                                  # local build
docker run --rm -p 8080:8080 ghcr.io/adorjannm/la-nuit-de-linfo:latest
```

## License

Original code: MIT, see [LICENSE](LICENSE). Third-party media keep their own licenses, listed in [ASSET_CREDITS.md](ASSET_CREDITS.md).
