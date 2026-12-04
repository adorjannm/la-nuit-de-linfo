/**
 * The six galleries' timelines for the Decision Chamber (docs/decision-chamber.md), built from
 * the published room exhibits P1–E4 (`src/content/exhibits/`).
 *
 * - Title, summary, benefit, cost and sources come from the exhibit unchanged: benefit is the
 *   exhibit's positive effects, cost its negative effects, so the chamber shows exactly what the
 *   room showed.
 * - Order: the three past exhibits in room order, then the present (2026) one.
 * - The 2046 texts below are the only new writing. They are speculative scenarios, AI-assisted
 *   and prepared before the event, not predictions: each says what that gallery's 2046 looks like
 *   when the item's benefits and its costs both disappear. They carry no figures and restate only
 *   effects the exhibit itself names. TODO(integration): futures teammate to review the wording.
 */
import { cultureExhibits } from '@/content/exhibits/culture';
import { explorationExhibits } from '@/content/exhibits/exploration';
import { healthExhibits } from '@/content/exhibits/health';
import { planetExhibits } from '@/content/exhibits/planet';
import { societyExhibits } from '@/content/exhibits/society';
import { technologyExhibits } from '@/content/exhibits/technology';
import type { GalleryId, GalleryTimeline, TimelineItem } from '@/domain/types';

/** The fields every gallery's local exhibit type shares (they are copies of one shape). */
interface SourceExhibit {
  id: string;
  galleryId: string;
  era: 'past' | 'present';
  title: string;
  period: string;
  summary: string;
  positiveEffects: readonly { text: string }[];
  negativeEffects: readonly { text: string }[];
  sourceIds: readonly string[];
  assetIds: readonly string[];
}

interface Authored {
  /** Kebab-case suffix of the stable item ID, `<gallery>-<slug>`. Never change once shipped. */
  slug: string;
  /** Speculative: this gallery's 2046 without the item. */
  withoutIt2046: string;
}

/** The present item is shown as 2026: erasing it means stopping it now. */
const PRESENT_YEAR = '2026';

function toItem(galleryId: GalleryId, exhibit: SourceExhibit, authored: Authored): TimelineItem {
  return {
    id: `${galleryId}-${authored.slug}`,
    galleryId,
    period: exhibit.era,
    yearLabel: exhibit.era === 'present' ? PRESENT_YEAR : exhibit.period,
    title: exhibit.title,
    summary: exhibit.summary,
    benefit: exhibit.positiveEffects.map((effect) => effect.text).join(' '),
    cost: exhibit.negativeEffects.map((effect) => effect.text).join(' '),
    withoutIt2046: authored.withoutIt2046,
    sourceIds: [...exhibit.sourceIds],
    assetIds: [...exhibit.assetIds],
  };
}

/**
 * Build one timeline. Throws at module load if an exhibit is missing, has no authored text, or
 * the gallery does not have exactly three past exhibits and one present one, so broken content
 * fails the build instead of reaching visitors.
 */
function buildTimeline(
  galleryId: GalleryId,
  exhibits: readonly SourceExhibit[],
  authored: Record<string, Authored>,
  original2046: string,
): GalleryTimeline {
  const past = exhibits.filter((exhibit) => exhibit.era === 'past');
  const present = exhibits.filter((exhibit) => exhibit.era === 'present');
  if (past.length !== 3 || present.length !== 1) {
    throw new Error(`${galleryId}: expected 3 past and 1 present exhibits`);
  }
  const ordered = [...past, ...present].map((exhibit) => {
    if (exhibit.galleryId !== galleryId) throw new Error(`${exhibit.id} is not in ${galleryId}`);
    const text = authored[exhibit.id];
    if (!text) throw new Error(`${galleryId}: no 2046 text for ${exhibit.id}`);
    return toItem(galleryId, exhibit, text);
  });
  return {
    galleryId,
    items: [ordered[0], ordered[1], ordered[2], ordered[3]],
    original2046,
  };
}

const planet = buildTimeline(
  'planet',
  planetExhibits,
  {
    P1: {
      slug: 'coal-power',
      withoutIt2046:
        'Without two decades of coal, far less carbon dioxide has built up in the atmosphere and city air is cleaner to breathe. But the cheap, round-the-clock power that drove fast industrial growth came later or not at all: some regions electrified more slowly, and the jobs of coal country were never created.',
    },
    P2: {
      slug: 'fast-fashion',
      withoutIt2046:
        'Clothes in this 2046 cost more and last longer: people own fewer of them and repair more. Far less water, land and raw material goes into garments, and far less clothing is thrown away. But many factory jobs in manufacturing countries never existed, and dressing well takes a bigger share of a small income.',
    },
    P3: {
      slug: 'solar-and-wind',
      withoutIt2046:
        'Solar and wind never became cheap, so electricity in this 2046 still leans on burning fuel, and its emissions stay higher for longer. Landscapes, seascapes and heritage sites are free of wind farms and solar fields, and fewer minerals are mined to build them.',
    },
    P4: {
      slug: 'electric-mobility',
      withoutIt2046:
        'Electric mobility was stopped in 2026, so most cars and buses in this 2046 still burn fuel: city streets carry tailpipe pollution and transport stays a large source of emissions. Demand for battery minerals stays far lower, and fewer mining communities bear its cost.',
    },
  },
  'In AURA’s 2046 the last large coal plants are closing, but the carbon they released still warms the climate. Solar and wind supply most new electricity and electric vehicles fill the streets, with the mines for their minerals growing alongside. Clothes are still cheap and plentiful, and textile waste is a problem the circular economy has only begun to solve.',
);

const society = buildTimeline(
  'society',
  societyExhibits,
  {
    S1: {
      slug: 'social-media',
      withoutIt2046:
        'Without social networks, scattered families, diasporas and communities of interest keep in touch through messages, calls and local groups, and creators reach audiences through editors and labels again. Misinformation and harassment still exist but spread more slowly, and adolescents grow up without feeds built to hold their attention.',
    },
    S2: {
      slug: 'gig-economy',
      withoutIt2046:
        'Without the gig economy, rides, deliveries and odd jobs are arranged by companies and agencies, slower and less convenient. Fewer people can fit paid work around study or care at short notice, but more of the work that exists comes with a contract, steadier pay and social protection.',
    },
    S3: {
      slug: 'affordable-aviation',
      withoutIt2046:
        'Without cheap flights, flying is something most people in this 2046 do rarely. Studying abroad, visiting distant family and holidays overseas are harder to afford, and more journeys go by rail and road. Aviation adds far less to global warming.',
    },
    S4: {
      slug: 'digital-education',
      withoutIt2046:
        'Digital education was stopped in 2026, so learning in this 2046 happens mostly in classrooms and libraries again. Adults returning to study and people far from good schools have fewer ways in, and AI tutors never become common. Local languages, traditions and ways of teaching keep more room in the classroom.',
    },
  },
  'In AURA’s 2046 almost everyone is online: social networks, app-based work, cheap flights and digital classrooms are ordinary parts of life. They connect people across distance and open learning to anyone with a connection. Public debate stays fragile, much platform work stays insecure, flying remains a stubborn source of emissions, and smaller languages struggle for room online.',
);

const health = buildTimeline(
  'health',
  healthExhibits,
  {
    H1: {
      slug: 'livestock-antibiotics',
      withoutIt2046:
        'Without routine antibiotics for healthy herds, the lowest-cost models of animal farming never took hold, and meat, eggs and milk cost more. Antibiotics are more likely to work when people and animals truly need them, because resistance has had less to feed on in farms, soils and water.',
    },
    H2: {
      slug: 'animal-research',
      withoutIt2046:
        'Without animal-based research since 2010, far fewer animals have suffered in laboratories, and alternatives such as organoids and computer models had to grow up faster. Some questions that only a whole living body could answer took longer, and some treatments reached patients later.',
    },
    H3: {
      slug: 'health-wearables',
      withoutIt2046:
        'Without health wearables, watches in this 2046 simply tell the time. Fewer people follow their activity and sleep, and some heart rhythm problems are found later, at the doctor’s rather than on the wrist. The most intimate records of daily life, heartbeats, sleep and movements, were never collected, sold or exposed.',
    },
    H4: {
      slug: 'gene-and-cell-therapies',
      withoutIt2046:
        'Genetic and cellular therapies were stopped in 2026. Some cancers and inherited disorders that could have been treated at their root are managed with older medicines, or not at all. Health budgets are spared their very high costs, and the question of who gets access never has to be answered.',
    },
  },
  'In AURA’s 2046 medicine is more personal than ever: gene and cell therapies treat conditions that were once untreatable, and wearables watch over millions of hearts. Yet those treatments still reach only some patients, resistant infections are harder to treat, animal research continues beside newer alternatives, and the human body has become one of the richest sources of data there is.',
);

const technology = buildTimeline(
  'technology',
  technologyExhibits,
  {
    T1: {
      slug: 'ai-data-centres',
      withoutIt2046:
        'AI data centres stopped growing in 2026. Translation, coding help and conversational assistants stay modest, and research that large models could have sped up moves more slowly. The electricity, water, land and materials those halls would have taken go to other uses.',
    },
    T2: {
      slug: 'smartphones',
      withoutIt2046:
        'Without smartphones, computers in this 2046 stay on desks and laps. Maps, banking and public services are harder to reach for people far from a bank branch or a library, and keeping in touch is less constant. Nights are less often lit by a screen, and fewer hours are spent sitting still with one.',
    },
    T3: {
      slug: 'facial-recognition',
      withoutIt2046:
        'Without facial recognition, phones unlock with codes and fingerprints, and identity checks take longer. Faces in a crowd stay anonymous: no camera can name passers-by, and nobody is wrongly matched by a system that errs more often for some groups than for others.',
    },
    T4: {
      slug: 'autonomous-machines',
      withoutIt2046:
        'Without autonomous machines, people still do much of the dangerous and repetitive work in factories, warehouses and on the roads, and production is less consistent. Driverless transport never reaches people who cannot drive. Jobs change more slowly, and fewer workers have to retrain in a hurry.',
    },
  },
  'In AURA’s 2046 intelligent machines are everywhere: AI runs in vast data centres, a phone sits in every pocket, faces open doors and robots do much of the heavy, repetitive work. People can do more than ever before. The electricity and water behind computing, privacy in public spaces and the pace of change at work are the great debates of the age.',
);

const culture = buildTimeline(
  'culture',
  cultureExhibits,
  {
    C1: {
      slug: 'digital-streaming',
      withoutIt2046:
        'Without streaming, music and film in this 2046 are still bought, borrowed and broadcast. Catalogues are smaller and cost more, and fewer artists from small scenes reach the world. The money that does flow is spread across more shops, labels and venues, and fewer musicians depend on tiny payments per play.',
    },
    C2: {
      slug: 'cultural-tourism',
      withoutIt2046:
        'Without mass cultural tourism, far fewer people have stood in front of the monuments they read about, and many museums and historic towns have less money for upkeep and fewer local jobs. Old streets and buildings wear more slowly, and historic centres stay home to the people who live there.',
    },
    C3: {
      slug: 'ai-generated-art',
      withoutIt2046:
        'AI-generated art was stopped in 2026. Making images, music and video still takes skill and time, and the experiments those tools might have opened never happen. Artists’ work is not used to train models without their permission, and illustrators and voice actors keep more of their commissions.',
    },
    C4: {
      slug: 'digital-archives',
      withoutIt2046:
        'Without digital cultural archives, much of the world’s heritage exists only as originals in a few buildings. Fragile records that were damaged or destroyed are gone for good, and people far away cannot see them. Institutions are spared the endless work of storing, migrating and securing digital files.',
    },
  },
  'In AURA’s 2046 culture is a vast stream: almost every song, film and archive is a click away, heritage sites draw visitors from everywhere, and AI helps anyone make images and music. Creators still argue over their share of the income, crowded historic centres struggle to stay liveable, and authorship has become a question with many answers.',
);

const exploration = buildTimeline(
  'exploration',
  explorationExhibits,
  {
    E1: {
      slug: 'satellite-megaconstellations',
      withoutIt2046:
        'Megaconstellations were stopped in 2026. Many remote and underserved places are still waiting for cables and towers, and some stay offline. Low orbit is less crowded, and telescopes see a darker sky with fewer satellite trails.',
    },
    E2: {
      slug: 'reusable-spaceflight',
      withoutIt2046:
        'Without reusable rockets, every launch in this 2046 throws its booster away. Space stays expensive, fewer scientific and crewed missions fly, and journeys around the Moon come later. Fewer launches also mean less soot in the upper atmosphere.',
    },
    E3: {
      slug: 'earth-observation',
      withoutIt2046:
        'Without radar Earth observation satellites, floods, melting ice and changing land are seen later and less clearly, and disaster responders work with fewer images from above. The budgets and launches those satellites would have used go to other missions.',
    },
    E4: {
      slug: 'deep-ocean-exploration',
      withoutIt2046:
        'Without deep-ocean exploration, the deep sea is still almost unknown: its creatures and environments stay undiscovered, and protecting what nobody has seen is harder. The deepest habitats stay undisturbed by research vessels and their sampling.',
    },
  },
  'In AURA’s 2046 humanity watches its planet from orbit, returns to the Moon on reusable rockets, maps more of the ocean floor and connects remote villages through satellite networks. Low orbit is crowded, astronomers work around satellite trails, launches leave more soot high in the atmosphere, and every mission competes for the same budgets.',
);

/** All six timelines, keyed by gallery. */
export const MUSEUM_TIMELINES: Record<GalleryId, GalleryTimeline> = {
  planet,
  society,
  health,
  technology,
  culture,
  exploration,
};
