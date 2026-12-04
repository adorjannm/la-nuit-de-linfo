# Data Detective — Scientific Evidence Inspector

**Where the figure is displayed:** The Planet gallery, `/museum/planet/`, in the **Archive intake** record below the decision chamber (direct link: `/museum/planet/#archive-intake`).
**Where it is checked:** `/challenges/data-detective/` (static page, no account, works offline once loaded). Open it from the record with **Inspect this figure**, or from the Data Detective card on the jury hub, `/challenges/`.
**Code:** `src/features/challenges/evidence/`:
- `calculation.ts`: pure logic (formula, duplicate detection, decisions, figure in use);
- `evidence-inspector.tsx`: the inspector UI;
- `intake-record.ts`: pure state of the figure the gallery displays;
- `archive-intake.tsx`: the record UI, mounted for The Planet by one line in `src/features/gallery/gallery-shell.tsx`;
- `calculation.test.ts`, `intake-record.test.ts`: unit tests. The end-to-end journey is in `src/tests/e2e/data-detective.spec.ts`.

## Story

Before a figure joins MUSEUM 2046, an archivist must check it. The Planet gallery is about electricity, and its archive intake shows a figure waiting for review: a fictional city's reported renewable-electricity share. From that figure, the visitor opens the inspector, sees the data and the calculation, finds why the figure is wrong, previews a correction and records an explicit, reasoned decision. Back in the gallery, the record shows the figure that decision put in use, with the decision, its time and its reason.

## How the brief is met

The brief asks for a check on one result the app already displays, reachable from that result.

| The brief asks for | Where it is in the museum |
|---|---|
| A result the app already displays | The renewable share in The Planet's archive intake record |
| A check reachable from that result | **Inspect this figure** on the record. The inspector links back with **Back to the figure in The Planet**, at the top and after each decision |
| The source data or the calculation rule behind the result | Inspector sections **1. The data** (every row) and **2. How the figure is calculated** |
| Replay the inconsistency and compare the initial result with the corrected estimate | Sections 2 and **3. Compare**: 71.4 % as reported, 60.0 % corrected, −11.4 percentage points |
| Accept the correction, or leave the anomaly for verification | Section **4. Your decision**: *Accept* puts 60.0 % in use; *Reject* keeps the reported 71.4 %, flagged for verification |
| The choice and its reason stay consultable | Section **5. Audit trail** lists every decision. The gallery record shows the latest decision, its UTC time and its reason, and the number of decisions on record |

## Dataset (synthetic, version 1)

| Row | Source | Type | MWh |
|---|---|---|---|
| 1 | Solar | Renewable | 40 |
| 2 | Wind | Renewable | 20 |
| 3 | Other | Non-renewable | 40 |
| 4 | Solar | Renewable | 40 ← duplicate of row 1 |

The data is fictional. Both the record and the inspector label it as synthetic. The record has a dashed frame and its own *Synthetic training record* label, sits below the stations and the decision chamber, and states that no exhibit cites it. It is kept apart from the museum's scientific sources and from the investment simulation (PRODUCT_SPEC.md §8): it only reads evidence decisions, and it never changes gallery progress, the strategy or the credits.

## What the inspector demonstrates

| Requirement | How it is shown |
|---|---|
| Explain the calculation | Formula `100 × renewable ÷ total`, with every addend written out |
| Demonstrate inconsistent data | The duplicated row is detected automatically (same source, type and amount as an earlier row). It is flagged in text, not only by colour |
| Preview the correction | A corrected result without the duplicate, marked *preview (not applied)* |
| Compare results | Side-by-side figures and bars: **71.4 % as reported → 60.0 % corrected, −11.4 percentage points** |
| Explicit accept / reject | Radio choice plus a required rationale. An empty or whitespace-only rationale is refused with an error message |
| Record reasoning and timestamp | Each decision becomes an immutable audit entry (`EvidenceDecision`): ID, dataset version, both figures, decision, rationale and ISO timestamp |
| Effect of the decision | Accepted: the corrected 60.0 % is in use. Rejected: the original 71.4 % is kept but stays flagged for verification. The latest decision wins, earlier entries are never edited, and the gallery record shows the same figure as the inspector |

The original data is never modified. The correction is computed on a copy.

## The figure in the gallery

| Latest decision | The Planet shows | Status |
|---|---|---|
| None | 71.4 % | *Unreviewed*: as the city reported it |
| Accepted | 60.0 %, with the reported 71.4 % struck through | *Corrected* |
| Rejected | 71.4 % | *Flagged for verification* |

The record reuses the inspector's functions (`analyse`, `getCurrentValue`, `getLatestDecision`) and its formatting, so the gallery and the inspector cannot show different figures or times. Each status is written in words; colour and symbols only reinforce it. Before the visitor's saved decisions are read, the static page shows *Reading your decisions…* instead of a figure, so it never shows a review state that might be wrong. Arriving through *Back to the figure in The Planet* (or any link to `#archive-intake`) scrolls to the record and moves keyboard focus to it, so keyboard and screen-reader visitors continue from the record.

## Calculation

- As reported: (40 + 20 + 40) ÷ (40 + 20 + 40 + 40) = 100 ÷ 140 = **71.4 %**
- Corrected: (40 + 20) ÷ (40 + 20 + 40) = 60 ÷ 100 = **60.0 %**
- Difference: 60.0 − 71.4 = **−11.4 pp**

Guards: non-finite or negative amounts, a zero total, or a renewable amount above the total all return "no result" instead of a misleading number. Percentages are rounded to one decimal place.

## Demo steps for the jury

1. Open `/museum/planet/` (or enter The Planet from the atrium) and scroll to **Archive intake**, below the decision chamber. The record shows **71.4 %**, *Unreviewed*, and *Latest decision: None yet*.
2. Select **Inspect this figure**. The inspector opens and says the figure on display in The Planet is the one it checks.
3. In **1. The data**, row 4 is flagged "Duplicate of row 1".
4. In **2. How the figure is calculated**, compare the reported 71.4 % with the corrected preview of 60.0 %.
5. In **3. Compare**, the figure in use is 71.4 % with the status *Unreviewed*.
6. In **4. Your decision**, select **Record decision** without choosing an option or writing a rationale. An error appears and nothing is recorded.
7. Choose **Accept**, write a rationale (e.g. "Row 4 repeats the solar meter export"), then record. A confirmation appears, the figure in use becomes 60.0 %, and a new row appears in **5. Audit trail**.
8. Select **Back to the figure in The Planet**. The record now shows **60.0 %** with 71.4 % struck through, *Corrected*, the decision, its time, your rationale and *1 decision* on record.
9. Reload the page. The record still shows 60.0 %: decisions are restored from local storage.
10. Select **Inspect this figure** again, choose **Reject** with another rationale, then go back. The record returns to **71.4 %**, *Flagged for verification*, with *2 decisions* on record. Both entries remain in the inspector's audit trail.

## Privacy and storage

Decisions are stored only in this browser (`localStorage` key `museum2046:visitor:v1`). They contain no personal identity and are never sent anywhere. If the browser blocks storage, the page says so and keeps decisions for the current session only.

## Tests

`npm run test` covers:
- the formula and its guards;
- duplicate detection;
- the non-mutation of the original data;
- the exact 71.4 → 60.0 (−11.4 pp) scenario;
- rationale validation;
- audit-entry shape and timestamp;
- the accepted, rejected and latest-wins status;
- the store accepting the generated IDs and appending entries in order;
- the figure the gallery displays for no decision, an accepted one, a rejected one and several in a row, read from the visitor store (`intake-record.test.ts`).

`npm run test:e2e` (against the static export, desktop and mobile) covers the journey from The Planet: **Inspect this figure** → accept → back to the record → reload → reject → back to the record. It also checks that the static HTML links to the inspector without showing a review state (`data-detective.spec.ts`). The smoke suite requests `/challenges/data-detective/` directly through `ROUTES.dataDetective`.

## Known limitations

- **Reset:** the global "reset visit" also clears the audit trail, which returns the gallery record to *Unreviewed*. A separate sandbox reset has been requested from D1 (see #7). Until it exists, the inspector has no reset button of its own, so it cannot wipe museum progress by accident.
- The record is the only place in the museum that displays this figure; the other galleries do not show it.

## In the 3D tour: the audit desk in the Hall of Tomorrow

The tour (`/`) displays one result of its own: the visitor's **2046 index**, per topic and overall, on the Hall's steles. The audit desk checks exactly that number.

**Code:** `src/features/tour/audit/ledger.ts` (the ledger, the inconsistent copy, duplicate detection and correction; tested in `ledger.test.ts` against `computeFuture` for 200+ erasure sets), `audit-log.ts` (append-only log in `localStorage` under `museum2046:tour-audit:v1`), `audit-desk.tsx` (the UI), `src/features/tour/hud/audit-overlay.tsx` (the `'audit'` overlay). Preview: `/lab/audit` (`?demo=1` erases the first item of every room).

| The brief asks for | Where it is on the desk |
|---|---|
| Inspect the source data or rule | **1. The result** (overall and per topic, witnessed cyan, yours amber) and **2. Where it comes from**: the rule in words, the formula `index(topic) = clamp(baseline + Σ ripple, 0, 100)`, and the source rows as a table (room, erased item, topic, points, note) |
| Replay inconsistent data and compare | **3. Replay the inconsistent copy**: a hurriedly transcribed copy of the visitor's ledger repeats its largest ripple row. The rule "same erased item, same topic, counted more than once" flags it (outlined and labelled *Counted twice*, not colour alone). Original (copy) and estimated-after-correction sit side by side with the difference in points, per topic and overall, computed from the rows |
| Accept or leave pending, with a kept reason | **4. Decide**: accept the correction or leave pending review, reason required. Every decision is appended to the **Decision log** (id, ISO time, topic, both values, decision, reason), newest first, and survives a reload. A pending entry is resolved by a later entry that names it; nothing is edited or deleted |

The Hall always uses the real ledger, never the copy, so a decision never changes the Hall's numbers; the desk says so. With no erasure yet, the desk uses a demonstration set and says so.

### Demo script (keyboard only, about one minute)

1. Open `/lab/audit?demo=1` (or the audit overlay in the Hall). Tab to **Topic**: the result reads "Your 2046: N · witnessed: M".
2. Read *Where it comes from*: the formula and the rows; the sum of the rows equals the index.
3. *Replay*: the flagged row is outlined and labelled *Counted twice*; compare original, corrected and the difference.
4. Select *Accept the correction*, type a reason, press **Record the decision**. Reload: the log entry is still there.
5. Select *Leave pending review*, type a reason, record. Later, pick the pending entry under **Resolves** and record an acceptance: both entries stay in the log.
