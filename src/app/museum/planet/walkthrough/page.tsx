import type { Metadata } from 'next';
import { planetGallery } from '@/content/galleries/planet';
import { PlanetWalkthrough } from '@/features/walkthrough/planet-walkthrough';

export const metadata: Metadata = {
  title: 'The Planet walkthrough',
  description: 'Walk between the three exhibits in the Planet gallery.',
};

export default function PlanetWalkthroughPage() {
  return <PlanetWalkthrough gallery={planetGallery} />;
}
