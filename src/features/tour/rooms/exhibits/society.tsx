import type { TopicArt } from '../../contracts';
import { SocietyDecor } from './society/decor';
import { SOCIETY_PIECES } from './society/pieces';

/**
 * The society room ("How we live together"): a basic phone spinning a thread of gold (M-Pesa),
 * a glass globe of joined lights (a billion on one network), a key under a brass lock (GDPR) and
 * a desk floating in a window (remote work), in a warm civic square of windows and festoon lights.
 */
export const societyArt: TopicArt = {
  pieces: SOCIETY_PIECES,
  Decor: SocietyDecor,
};
