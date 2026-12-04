# Content brief for the seven rooms

Shape: `TopicContent` in `src/features/tour/contracts.ts` (read its comments: they are the rules).
One file per topic: `src/features/tour/content/<topic>.ts`, exporting `const <topic>: TopicContent`.
Replace the `placeholderTopic(...)` call; do not import the placeholder.

## The 28 exhibits (ids, years and slots are fixed: other rooms reference them)

| Room (name · motto) | slot 0 · past | slot 1 · past | slot 2 · present | slot 3 · present |
|---|---|---|---|---|
| planet · Planet · Where we live | `planet-seed-vault` 2008 Svalbard Global Seed Vault opens | `planet-paris-agreement` 2015 The Paris Agreement | `planet-cheap-solar` 2020 Solar becomes the cheapest electricity in history | `planet-30x30` 2022 Kunming-Montreal pact: protect 30 % of land and sea by 2030 |
| society · Society · How we live together | `society-mobile-money` 2007 M-Pesa: money on a basic phone | `society-billion-network` 2012 One billion people on one social network | `society-gdpr` 2018 GDPR: privacy becomes an enforceable right | `society-remote-work` 2020 The great remote-work shift |
| health · Health · How we live better | `health-hpv-vaccine` 2006 The first vaccine against a cancer (HPV) | `health-crispr` 2012 CRISPR-Cas9 gene editing | `health-mrna-vaccines` 2020 mRNA vaccines | `health-malaria-vaccine` 2021 The first malaria vaccine recommended by WHO |
| technology · Technology · What we create | `technology-smartphone` 2007 The smartphone | `technology-deep-learning` 2012 The deep-learning breakthrough (AlexNet) | `technology-alphafold` 2020 AlphaFold predicts protein structures | `technology-generative-ai` 2022 Generative AI for everyone |
| culture · Culture · Who we are | `culture-streaming` 2008 Streaming: music without owning it | `culture-museums-online` 2011 The world's museums go online | `culture-parasite` 2020 A film not in English wins Best Picture (Parasite) | `culture-notre-dame` 2024 Notre-Dame reopens, rebuilt with its digital twin |
| exploration · Exploration · Where we go next | `exploration-higgs-boson` 2012 The Higgs boson is found | `exploration-reusable-rockets` 2015 A rocket lands and flies again | `exploration-webb-telescope` 2021 The James Webb Space Telescope | `exploration-dart` 2022 DART: humanity moves an asteroid |
| sports · Sports · The essence of life | `sports-bolt-958` 2009 100 m in 9.58 s | `sports-london-paralympics` 2012 London's sold-out Paralympics | `sports-messi-world-cup` 2022 Messi lifts the World Cup | `sports-paris-parity` 2024 Paris: as many women as men at the Games |

Titles above are working titles: write the real `title` (≤ 40 characters) and `tagline`.

## Writing rules

- **2006–2026 is real.** Every sentence in `story` and every `facts` value must be something you
  are certain is true. No invented numbers, quotes or dates. If unsure of a figure, leave it out.
  `sourceNote` names a real, checkable source (organisation plus publication or dataset).
- **Voice.** A good museum plaque: concrete, human, present tense for what is on show, no hype,
  no "revolutionary", no rhetorical questions, no em-dash pile-ups. Start `story` with the moment
  (who, where, when), then why it matters to people.
- **Double-edged exhibits** (`society-billion-network`, `technology-generative-ai`,
  `culture-streaming`, `society-remote-work`, `technology-smartphone`): say the cost honestly.
- `ifErased` teases the stake without numbers: "Without it, …".
- `art.alt` describes a 3D piece a sculptor could build from simple shapes and light
  (e.g. "A vault door half-buried in ice, a single seed glowing inside").

## Ripples (the decision engine reads these)

`ripple[topic]` = points added to that topic's 2046 index when the item is **erased**.

- Own topic: required, **−10 to −28** (the more foundational, the bigger).
- Other topics: **two to four** of them, **−3 to −14** each. Choose links a visitor can believe
  (no mRNA vaccines → no live sport in 2021; no smartphone → no mobile money at scale).
- **Silver linings**: only on double-edged exhibits, at most one positive value each,
  **+3 to +8** (no billion-user network → Health +5: calmer minds). Add a matching entry in the
  affected room's `future.silverLinings` only if that room is yours; otherwise skip it.
- Every key in `ripple` needs a one-sentence `rippleNotes` entry: "Without X, Y."
- Keep the four items of a room different in weight, so the choice is a real trade-off.

## 2046 (fiction, and the UI says so)

- `future.baseline`: **70 to 86**. The witnessed 2046 is hopeful but not perfect:
  "despite some terrible events along the way, humanity had found a smart way to live and grow".
- Three `milestones` per room: concrete things the traveller saw (a place, an object, a habit),
  not statistics. Each has `dependsOn` with **two to three** entries; across the room's three
  milestones use **all four of the room's own items at least once** and **at least two items
  from other rooms** (ids from the table). `yours` says what that milestone looks like without
  the item: `lost` (never happens), `delayed` (arrives decades late), `diminished` (a thin version).
- `verdicts`: one sentence each for better / same / worse / collapsed, about this room's 2046.
- `intro`: one or two sentences for entering the room. `dilemma`: the gate's question, in the
  room's own words (default idea: "One of these four never happened. Which one does history lose?").
