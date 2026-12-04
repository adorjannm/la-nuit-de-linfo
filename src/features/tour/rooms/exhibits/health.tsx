import type { TopicArt } from '../../contracts';
import { DefaultPiece } from './default-piece';

/** The four pieces of the health room, by slot. Wave 2 replaces each DefaultPiece and adds `Decor`. */
export const healthArt: TopicArt = {
  pieces: [DefaultPiece, DefaultPiece, DefaultPiece, DefaultPiece],
};
