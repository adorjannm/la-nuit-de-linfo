# Data Detective — Scientific Evidence Inspector

**Where:** `/challenges/data-detective/` (static page, no account, works offline once loaded).
**Code:** `src/features/challenges/evidence/` — `calculation.ts` (pure logic), `evidence-inspector.tsx` (UI), `calculation.test.ts` (unit tests).

## Story

Before a figure enters MUSEUM 2046, an archivist must check it. The visitor inspects a city's reported renewable-electricity share, finds why it is wrong, previews a correction and records an explicit, reasoned decision.

## Dataset (synthetic, version 1)

| Row | Source | Type | MWh |
|---|---|---|---|
| 1 | Solar | Renewable | 40 |
| 2 | Wind | Renewable | 20 |
| 3 | Other | Non-renewable | 40 |
| 4 | Solar | Renewable | 40 ← duplicate of row 1 |

The data is fictional. It is labelled as synthetic on the page and is kept separate from the museum's scientific sources and from the investment simulation.

## What the inspector demonstrates

| Requirement | How it is shown |
|---|---|
| Explain the calculation | Formula `100 × renewable ÷ total`, with every addend written out |
| Demonstrate inconsistent data | The duplicated row is detected automatically (same source, type and amount as an earlier row). It is flagged in text, not only by colour |
| Preview the correction | A corrected result without the duplicate, marked *preview (not applied)* |
| Compare results | Side-by-side figures and bars: **71.4 % as reported → 60.0 % corrected, −11.4 percentage points** |
| Explicit accept / reject | Radio choice plus a required rationale. An empty or whitespace-only rationale is refused with an error message |
| Record reasoning and timestamp | Each decision becomes an immutable audit entry (`EvidenceDecision`): ID, dataset version, both figures, decision, rationale and ISO timestamp |
| Effect of the decision | Accepted: the corrected 60.0 % is in use. Rejected: the original 71.4 % is kept but stays flagged. The latest decision wins, and earlier entries are never edited |

The original data is never modified. The correction is computed on a copy.

## Calculation

- As reported: (40 + 20 + 40) ÷ (40 + 20 + 40 + 40) = 100 ÷ 140 = **71.4 %**
- Corrected: (40 + 20) ÷ (40 + 20 + 40) = 60 ÷ 100 = **60.0 %**
- Difference: 60.0 − 71.4 = **−11.4 pp**

Guards: non-finite or negative amounts, a zero total, or a renewable amount above the total all return "no result" instead of a misleading number. Percentages are rounded to one decimal place.

## Demo steps for the jury

1. Open `/challenges/data-detective/`.
2. In **1. The data**, row 4 is flagged "Duplicate of row 1".
3. In **2. How the figure is calculated**, compare the reported 71.4 % with the corrected preview of 60.0 %.
4. In **3. Compare**, the figure in use is 71.4 % with the status *Unreviewed*.
5. In **4. Your decision**, click **Record decision** without choosing an option or writing a rationale. An error appears and nothing is recorded.
6. Choose **Accept**, write a rationale (e.g. "Row 4 repeats the solar meter export"), then record. The figure in use becomes 60.0 %, and a new row appears in **5. Audit trail**.
7. Choose **Reject** with another rationale. The figure returns to 71.4 % (flagged), and both entries remain in the audit trail.
8. Reload the page. The audit trail and the figure in use are restored from local storage.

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
- the store accepting the generated IDs and appending entries in order.

## Known limitations

- **Reset:** the global "reset visit" also clears the audit trail. A separate sandbox reset has been requested from D1 (see #7). Until it exists, the inspector has no reset button of its own, so it cannot wipe museum progress by accident.
- The page is reachable directly. Linking it from `/challenges` is up to the owner of that page.
