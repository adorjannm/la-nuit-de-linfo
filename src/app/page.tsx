import type { Metadata } from 'next';
import { TourExperience } from '@/features/tour/tour-experience';

export const metadata: Metadata = {
  title: 'Museum of 2046: walk the galleries in 3D',
  description:
    'A first-person visit through ten rooms: seven galleries of real achievements from 2006 to 2026, one erasure per room, and the 2046 your choices leave behind.',
};

export default function TourPage() {
  return (
    <main id="main">
      <TourExperience />
    </main>
  );
}
