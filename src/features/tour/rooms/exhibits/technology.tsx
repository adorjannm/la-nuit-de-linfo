import type { TopicArt } from '../../contracts';
import { DefaultPiece } from './default-piece';

/** The four pieces of the technology room, by slot. Wave 2 replaces each DefaultPiece and adds `Decor`. */
export const technologyArt: TopicArt = {
  pieces: [DefaultPiece, DefaultPiece, DefaultPiece, DefaultPiece],
};
