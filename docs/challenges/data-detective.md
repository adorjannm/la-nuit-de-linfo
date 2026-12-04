# Data Detective: the audit desk in the Hall of Tomorrow

## Jury: two minutes

1. Open `/?demo=1&at=hall:audit`. The tour opens in the Hall of Tomorrow with the **Audit desk** panel open.
2. **1. The result**: your 2046 index (amber) against the one on record (cyan), overall and per topic. Pick a topic.
3. **2. Where it comes from**: the rule in words, the formula, and every source row behind the figure (room, erased item, topic moved, points, note). The sum of the rows is shown under the table.
4. **3. Replay the inconsistent copy**: a hurriedly transcribed copy of the ledger repeats one row. The desk flags it ("Counted twice") and shows the original figure, the estimate after correction and the difference, per topic and overall.
5. **4. Decide**: accept the correction, or leave it pending review. A reason is required. Record it, then read it in the **Decision log**. Reload the page: the log is still there.

If you have not erased anything yet, the desk says so and uses a demonstration set (the first exhibit of every room erased).

## The result we chose

The 2046 index the Hall displays: for each of the seven topics and overall, the figure the visitor's erasures produced, next to the 2046 on record.

## Calculation rule (the same text the screen shows)

For each topic, the 2046 index is the on-record baseline plus the points of every erased item that ripples into that topic, kept between 0 and 100. **Each ripple weight counts for 60 % of its raw value, rounded, and never less than one point.** The overall index is the mean of the seven topics, rounded.

`index(topic) = clamp(baseline(topic) + Σ round(0.6 × ripple(erased item → topic)), 0, 100)`

The engine (`src/features/tour/domain/future.ts`, `RIPPLE_SCALE`, `ripplePoints`) and the ledger (`src/features/tour/audit/ledger.ts`, `AUDIT_RULE_TEXT`, `AUDIT_FORMULA`) use the same constant, so the figure in the Hall and the sum on the desk cannot disagree.

## The inconsistency

A duplicated row. The "transcribed copy" is the real ledger with its largest ripple row written twice. The detection rule: two rows with the same erased item and the same topic are the same row counted twice. The corrected estimate removes the copy. The Hall itself always uses the real ledger, so a decision on the copy never silently changes the visitor's result.

## Decision and traceability

- Two choices: **Accept the correction** (original → corrected) or **Leave pending review** (keep the original, flagged).
- A reason is required; an empty reason is refused with an alert.
- The log is append-only in `localStorage`: nothing is edited or deleted. A pending entry is settled by a later entry that names it (**Resolves**), so the history of a review stays readable.
- Each entry keeps the decision, the topic, the figures, the reason and the UTC time.

## Code

- `src/features/tour/audit/ledger.ts`: source rows, rule text, formula, the duplicated copy and its detection (unit tests in `ledger.test.ts`).
- `src/features/tour/audit/audit-log.ts`: the append-only decision log, validation of stored entries, open pending reviews.
- `src/features/tour/audit/audit-desk.tsx`: the desk UI; `src/features/tour/hud/audit-overlay.tsx`: the panel in the Hall.

The older static inspector (`/challenges/data-detective/`, `src/features/challenges/evidence/`) belongs to the previous six-gallery site and is not the submission.
