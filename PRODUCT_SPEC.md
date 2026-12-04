> **Current product:** the 3D museum tour described in [`docs/emergency/PLAN.md`](docs/emergency/PLAN.md) replaces the six-gallery product below; this document describes the older site.

# MUSEUM 2046 — Product specification

**Version:** 1.0 | **Date:** 2026-12-03 | **Event:** La Nuit de l'Info 2026

> Discover the past. Understand the present. Shape the future.

This is the agreed product baseline, with proposed implementation defaults marked below. The technical contract lives in `TECHNICAL_SPEC.md`; agent workflow lives in `AGENTS.md`.

## 1. Vision and scope

An English-language, responsive, premium virtual museum of humanity's achievements from 2006 to 2046. Visitors enter a believable cultural institution, explore six thematic galleries, learn about real achievements, make decisions about humanity's future, and unlock a personalized seventh gallery. Immersion is the primary wow factor; educational value and meaningful agency support it. The experience is optimistic but acknowledges trade-offs. Target an engaging first two minutes and a 5–8 minute main visit, with optional deeper exploration.

**Narrative:** In 2026, a time traveler returns from 2046 with an unstable archive of humanity's achievements. AURA, the museum's AI curator from 2046, helps visitors reconstruct the future collection. Their decisions illuminate plausible pathways, not a predetermined or scientifically predicted outcome.

**Constraints:** seven team members, 14 hours, open-source application and openly licensed third-party media; no mandatory proprietary runtime AI, accounts, backend or database. English only. All production assets local; do not use unverified web images or generated imagery as substitutes for approved internet assets. Original code, geometry and interface artwork are fine. MIT for original code is the proposed license, subject to team confirmation.

## 2. Visitor journey

1. Entrance: museum name, architectural hero, short time-travel story, start/resume visit; optional guided tour through the same galleries.
2. Atrium: interactive floor plan showing six galleries, progress, credits, AURA and locked Hall of Tomorrow. Visit galleries in any order.
3. Gallery: enter a perspective room; click-to-move between fixed stations and drag to look around. Open historical, present and future exhibits. AURA provides context. An equivalent list/button view offers the same content and actions without spatial navigation.
4. Decision chamber: choose one strategy and allocate credits. Inspect the resulting future exhibit. Revisit and change decisions at any time.
5. Future Council: review and redistribute the shared budget; navigate to incomplete galleries.
6. Hall of Tomorrow: after all six galleries are complete, explore six personalized future artifacts, a central visual representation of the visitor's world and explanations of choices and trade-offs.
7. Letter from 2046: personalized template-generated letter, print/save as PDF using browser print, return to council to compare another future, or reset with confirmation.

**Completion default:** open the past, present and future stations and submit the gallery's strategy. A preview of the future station is available before deciding. Track station visits, not individual variant IDs, so revising a decision does not relock completed galleries. No reading timer, quiz, minimum investment or requirement to spend all credits. All six completions are required for the Hall and letter, even on direct URLs. Reset clears progress; revisiting does not.

## 3. Experience and visual design

One coherent architectural identity: monumental proportions, limestone/stone, brass accents, editorial serif headings, legible sans-serif labels, realistic lighting and restrained transitions. Each gallery has distinct lighting, palette, materials and artifacts. Avoid generic dashboards, excessive neon and overdecorated interfaces. Use one configurable room renderer with fixed stations and constrained camera, not separate hand-built worlds. Provide visible controls for map, back, reset view, station selection, accessible mode and assistance. Mobile touch controls and reduced-motion behavior are required. No free walking, collisions or physics.

| Gallery ID | Name | Atmosphere | Past topic | Present topic | Future paths (A / B / C) |
|---|---|---|---|---|---|
| `planet` | The Planet | Forest green, natural stone, daylight, vegetation | Rise of solar energy | Global energy transition | Renewable transition / Nuclear renaissance / Energy-efficient civilization |
| `human-body` | The Human Body | White, turquoise, translucent biological forms | CRISPR gene editing | Precision medicine | Preventive healthcare / Advanced therapies / Universal healthcare access |
| `human-mind` | The Human Mind | Graphite, cobalt, computational patterns | Deep learning revolution | Generative AI | AI-assisted innovation / Safe and trustworthy AI / Accessible intelligence |
| `beyond-earth` | Beyond Earth | Dark, star-lit, planetary objects | Reusable spacecraft | Lunar exploration research | Earth observation / Lunar research facilities / Deep-space exploration |
| `living-together` | Living Together | Wood, terracotta, human-centered photography | Global digital connectivity | Digital inclusion | Lifelong education / Inclusive communities / Resilient cities |
| `essentials` | The Essentials | Olive, organic materials, water and agriculture | Precision agriculture | Sustainable food production | Precision farming / Alternative proteins / Regenerative agriculture |

Hall of Tomorrow: circular, monumental ivory/gold architecture, six future artifacts, central civilization visualization. Atrium: map and coherent entryways. AURA: original human-like holographic curator, translucent and restrained, not a generic chatbot bubble.

## 4. Content requirements

Thirty exhibit records: six historical (2006–2025), six present (2026), eighteen speculative (three future strategies per gallery). A completed personalized journey contains eighteen primary exhibits. Each station presents a concise plaque, optional details, a meaningful visual, why it matters, links to adjacent periods and sources. Historical topics may have roots before 2006; focus on the achievements during the actual period. Present-day statements must reflect verified 2026 information, not unsupported claims.

Future exhibits are visibly labeled **Possible 2046 scenario — not a prediction**. Each includes scientific foundations, enabling conditions, benefits to ordinary people, one remaining challenge and investment-sensitive description. Distinguish real evidence from imagined outcomes. Use primary or reputable scientific sources (e.g. IPCC, IEA, WHO, NASA, peer-reviewed research); no fabricated citations or statistics. Research topics above are proposed, not fact-checked exhibit copy. A visual may be reused across variants if appropriate, but different strategies should be visibly distinguishable.

## 5. Decision mechanics

- Shared budget of 100 fictional credits. Proposed defaults: start unallocated, 5-credit increments, 0–100 per gallery; cannot exceed 100 in aggregate. Reduce one allocation before increasing another; no negative values. Unspent credits are allowed. Council shows spent and remaining amounts.
- Six dilemmas, one per gallery: choose how to decarbonize, where healthcare should focus, how AI should develop, where space investment should focus, how to improve society, and how to secure food systems. Options correspond to the three paths in the gallery table. Explain at least one benefit and trade-off for each option.
- Strategy determines future artifact; investment tier determines scale/description (0 unprioritized, 5–10 limited, 15–25 moderate, 30+ high). These are illustrative rules, not calibrated causal estimates. No moral score, leaderboard, victory or failure. Zero funding means this scenario is not prioritized, not that a field disappears.
- Deterministic results; revising inputs updates both gallery and Hall immediately. No LLM required. Cross-gallery synergy is optional after core delivery.
- Before a strategy is selected, show a labeled preview (no selection committed). The Hall and letter use only submitted choices and current allocations.

## 6. AURA

Adaptive Universal Research Archivist: a calm, curious, optimistic fictional AI curator, implemented with rules and sourced content rather than a mandatory language model. Human-like hologram: use a verified licensed human model or original stylized SVG silhouette with CSS projection effect. No lip-sync or realistic facial animation required.

Reactions: welcome, gallery entry, exhibit selection, insufficient credits, optional inactivity hint, optional anomaly clue, gallery complete, all six complete, final exhibition. At least three genuinely distinct contextual reactions; target all applicable events. Offers navigation, factual context and explanations of choices. Persistent modes: Silent (manual only), Discreet (major milestones), Guided (contextual guidance). Dismissible and manually summonable; never blocks navigation, steals focus or requires audio. Text and reduced-motion alternatives. No claim that scripted AURA is a live generative AI.

## 7. Routes and required functionality

| Route | Responsibility |
|---|---|
| `/` | Entrance, start/resume, guided/free entry |
| `/museum` | Atrium, map, progress and Hall gate |
| `/museum/planet` | Planet gallery |
| `/museum/human-body` | Human Body gallery |
| `/museum/human-mind` | Human Mind gallery |
| `/museum/beyond-earth` | Beyond Earth gallery |
| `/museum/living-together` | Living Together gallery |
| `/museum/essentials` | Essentials gallery |
| `/council` | Budget and strategy review |
| `/future` | Gated personalized Hall of Tomorrow |
| `/future/letter` | Gated personalized letter and print |
| `/about` | Story, team, competition |
| `/sources` | Scientific sources, scenario methodology |
| `/credits` | Asset author, license, source, changes |
| `/privacy` | Local-only state, reset, no tracking by application |
| `/challenges` | Jury entry points and actual deliverables |

One shared gallery template. Exhibit detail is an accessible panel/modal, not necessarily a route. All pages are navigable directly; locked future routes offer an explanation and link to progress. AURA and map/council links should be available without obstructing the scene.

## 8. Selected partner challenges

Official catalogue: https://www.nuitdelinfo.com/defis . Team Mekk & Co. is on the registered-teams list of all five selected challenges (checked 2026-12-03, see #10). Challenge registration and withdrawal are now closed, so the selection is final. Check each full rubric, exact submission format and deadline before implementing. The national challenge and partner entries must be submitted separately as required.

| Challenge | Feature | Required demonstration / evidence |
|---|---|---|
| Faire revenir une mascotte d'antan | AURA | Original mascot, >=3 contextual reactions, useful help, adjustable frequency, persistent preferences, accessible controls |
| Ctrl+Alt+Lab | GAIA-46 in Planet | Fictional IoT device, plausible evolving simulated sensor data, live chart, threshold alert, manual trigger/reset; clearly simulated |
| Bug dans la matrice | Corrupted Archive | Optional investigation of three proposed fictional timeline anomalies; clue and correction; jury document with locations and solutions |
| GreenSkill | Museum Green Auditor | Reusable Claude skill to detect/correct inefficiency; run against museum, document before/after evidence and limitations |
| Data Detective | Scientific Evidence Inspector | Explain calculation, demonstrate inconsistent data, preview correction, compare results, explicitly accept/reject and record reasoning and timestamp |

**Registration:** confirmed for all five, including Bug dans la matrice, which had earlier been reported unavailable (#10). No challenge is substituted. The Ctrl+Alt+Lab brief reserves that challenge for teams at sites in France. The requirements above are working summaries from prior discussion, not a substitute for the live official briefs; #10 records each brief's scoring criteria as of 2026-12-03.

GAIA-46: urban environment sensor showing temperature, PM2.5 and humidity; clearly label units, illustrative threshold and simulated data; trend chart updates while visible, alert and manual threshold test. Data Detective: synthetic city electricity dataset: solar 40, wind 20, other nonrenewable 40 MWh, plus duplicated solar 40. Original result 100/140 = 71.4%; corrected 60/100 = 60.0%; change -11.4 percentage points. Preserve original data and preview; on acceptance use corrected value, on rejection retain original flagged value. Record rationale, decision, timestamp and before/after figures locally. Keep this sandbox separate from the scientific evidence and investment simulation.

Partner briefs (checked 2026-12-03): [Faire revenir une mascotte d'antan](https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a), [Ctrl+Alt+Lab](https://www.nuitdelinfo.com/defis/01a21de8-b424-7777-ba0f-f255a4769b1a), [Bug dans la matrice](https://www.nuitdelinfo.com/defis/01a1d3ab-7a58-72c4-8e3b-b460b18865f6), [GreenSkill](https://www.nuitdelinfo.com/defis/01a21f23-42c9-7c60-89c8-11ec0c8b6ee4), [Data Detective](https://www.nuitdelinfo.com/defis/01a22d88-5efb-7525-a26f-c1dae37cd544).

## 9. Delivery and priorities

Must have: beautiful entrance, navigable atrium, six distinct rooms with both navigation modes, 30 content records, AURA, budget and dilemmas, gated dynamic Hall and letter, accessibility and licensing. Selected partner deliverables are targeted subject to registration; protect the national project first. Nice to have: extra 3D objects, ambient audio with opt-in, cross-gallery synergy, extra exhibits. Excluded: authentication, multiplayer, backend, free movement, advanced physics, live forecasting, mandatory runtime AI.

| Elapsed time | Milestone |
|---|---|
| 0–1h | Agree contracts, owners, challenge registration; scaffold and deploy skeleton |
| 1–3h | One polished vertical slice: entrance/map → Planet → decision → future variant |
| 3–6h | Reusable spatial room, navigation, AURA and content integration |
| 6–8h | All primary features working, six galleries routable, Hall and letter functional |
| 8–10h | Finish verified content, partner features, polish; feature freeze at hour 10 |
| 10–12h | Integration, accessibility, performance, partner evidence |
| 12–13h | Verify production deployment, complete jury instructions |
| 13–14h | Submission and contingency; no risky new changes |

98 theoretical person-hours; plan ~78 productive person-hours with buffer. If the scene fails by hour 3, switch to CSS perspective with drag/pan and fixed stations. Cut extra media, not accessibility or the complete museum flow.

## 10. Release acceptance

- All six rooms accessible in any order; each has all three stations and a working decision chamber; no broken assets or unfinished placeholders.
- Mouse/touch drag and click-to-move work; keyboard and accessible mode can complete the entire journey; reduced motion avoids camera animation.
- AURA contextual reactions, dismiss/summon and preferences persist after refresh.
- Budget never exceeds 100; changing strategy and investment changes the correct outcome deterministically. Hall and letter locked until six completed galleries; direct URLs also enforce gate after hydration.
- Hall has six outcome artifacts and central visualization; letter prints cleanly; revising choices updates both; reset works.
- All claims sourced, future content labeled, licenses verified and displayed; no externally loaded unlicensed assets.
- Production static site passes smoke tests, works on mobile and desktop, and has no critical console errors. Partner challenge deliverables are independently reachable and documented. No claims of compliance or successful submission without evidence.

## 11. Decision status

Confirmed by team: six galleries, 2.5D, both navigation methods plus accessible alternative, room-specific atmospheres, human-like AURA, investment plus dilemmas, dynamic future exhibits and descriptions, moderate negative consequences, all-six Hall gate, English and five selected challenges. Proposed defaults adopted for implementation: station-based completion, starting with zero allocations, 5-credit steps, no mandatory spend, route names, MIT code license, content topics and timeboxes. Revisit only if the team explicitly changes them. Source brief and live challenge rubrics must be checked by the team; this document consolidates the conversation rather than certifying competition compliance.
