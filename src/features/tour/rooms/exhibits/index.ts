import type { TopicArt, TopicId } from '../../contracts';
import { cultureArt } from './culture';
import { explorationArt } from './exploration';
import { healthArt } from './health';
import { planetArt } from './planet';
import { societyArt } from './society';
import { sportsArt } from './sports';
import { technologyArt } from './technology';

/** Every themed room's art: one file per topic, each owned by one author. */
export const TOPIC_ART: Record<TopicId, TopicArt> = {
  planet: planetArt,
  society: societyArt,
  health: healthArt,
  technology: technologyArt,
  culture: cultureArt,
  exploration: explorationArt,
  sports: sportsArt,
};
