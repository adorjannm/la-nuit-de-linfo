import { Circle, CircleCheck, Contrast } from 'lucide-react';
import type { GalleryStatus } from './progress';

/** Empty, half-filled and checked circles: distinct in shape, not only in colour. */
export const STATUS_ICON: Record<GalleryStatus, typeof Circle> = {
  'not-started': Circle,
  'in-progress': Contrast,
  complete: CircleCheck,
};
