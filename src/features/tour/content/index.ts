import { TOPIC_IDS, type ExhibitItem, type TopicContent, type TopicId } from '../contracts';
import { culture } from './culture';
import { exploration } from './exploration';
import { health } from './health';
import { planet } from './planet';
import { society } from './society';
import { sports } from './sports';
import { technology } from './technology';

/** Every themed room's content. One file per topic, each owned by one curator. */
export const TOPICS: Record<TopicId, TopicContent> = {
  planet,
  society,
  health,
  technology,
  culture,
  exploration,
  sports,
};

export const ALL_ITEMS: readonly ExhibitItem[] = TOPIC_IDS.flatMap((id) => TOPICS[id].items);

const ITEMS_BY_ID = new Map(ALL_ITEMS.map((item) => [item.id, item]));

export function getItem(id: string | undefined): ExhibitItem | undefined {
  return id === undefined ? undefined : ITEMS_BY_ID.get(id);
}

export { MUSEUM } from './museum';
