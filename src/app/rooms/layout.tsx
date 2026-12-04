import type { ReactNode } from 'react';
import { RoomsExperience } from '@/features/walkthrough/rooms-experience';

/*
 * The rooms share one layout, and layouts persist across navigation: the 3D scene, the visitor
 * and their view carry on from one room to the next instead of reloading on each page.
 */
export default function RoomsLayout({ children }: { children: ReactNode }) {
  return <RoomsExperience>{children}</RoomsExperience>;
}
