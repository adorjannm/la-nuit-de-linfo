import type { Metadata } from 'next';
import { RoutePlaceholder } from '@/components/route-placeholder';

export const metadata: Metadata = { title: 'About' };

export default function Page() {
  return (
    <RoutePlaceholder
      title="About"
      owner="D2"
      purpose="Story, team and competition."
    />
  );
}
