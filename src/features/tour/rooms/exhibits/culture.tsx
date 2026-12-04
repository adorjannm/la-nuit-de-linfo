import type { TopicArt } from '../../contracts';
import { CultureDecor } from './culture/decor';
import { FramePiece, RoseWindowPiece, StatuettePiece, TurntablePiece } from './culture/pieces';

/** The four pieces of the culture room, by slot, and its theatre-backstage dressing. */
export const cultureArt: TopicArt = {
  pieces: [TurntablePiece, FramePiece, StatuettePiece, RoseWindowPiece],
  Decor: CultureDecor,
};
