# Design

## Context

The hub renders a typed list of five entries (`src/features/challenges/challenge-entries.ts`), one `const` per challenge, which other owners edit when their deliverable lands. On main, an entry has a single `demo` link or `null`. Data Detective needs two links: the figure in The Planet, where the check starts, and the inspector, which #18 requires on the hub. See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- One entry shape that covers zero, one or several demos, with no special case for Data Detective.
- Dead links fail the checks, including links to an element of a gallery page.

**Non-Goals:**
- Fetching the outbound links (GitHub, nuitdelinfo.com) in tests. CI stays offline.
- Changing what the Bug dans la matrice or Ctrl+Alt+Lab entries say when ready. #49 and #50 own that text. This change only converts their links to `demos`.

## Decisions

- **An ordered `demos` list replaces `demo`.** A second optional field, such as `alsoSee`, would have avoided touching open branches, but two fields for one idea make every reader and test handle both. Order carries meaning: the first demo is where a juror starts, so the card renders the demos as an `<ol>`.
- **Gallery routes count as exported pages.** `museum/[gallery]` exports one page per gallery ID, so the dead-link guard accepts `galleryRoute(id)` as well as a static `page.tsx`, and ignores a `#fragment` there. The e2e then checks that the fragment's element exists on the page.
- **`officialNameLang` is set per entry, not per page.** Only French titles switch the screen reader voice. English titles inherit the page's `en`.
- **Copy is written from main, not from plans.** The text names only features that are on main. A pending deliverable stays "In progress" with a note until its owner links it.

## Risks / Trade-offs

- **Conflicts with open PRs:** #49 and #50 each set `demo: {…}` in their entry. → Whichever landed later turned that line into `demos: [{…}]`, and typecheck fails until it does. Both sessions were told. Both landed first, and this change converted their lines when it merged main.
- **Two buttons wrap at narrow widths:** at 1024 px the Data Detective buttons need 546 px and the column has 538 px. → They wrap onto two rows, which still reads in visiting order. At 375 px they stack with no overflow.
- **Quoted figures can go stale:** the GreenSkill text quotes measured figures. → They come from `docs/challenges/greenskill.md`, and whoever changes that doc updates the entry too.
