import type { Metadata } from 'next';
import { RoutePlaceholder } from '@/components/route-placeholder';

export const metadata: Metadata = { title: 'Privacy' };

export default function Page() {
  return (
    <RoutePlaceholder
      title="Privacy"
      owner="D1 / D2"
      purpose="Your visit is stored only in this browser (localStorage). Nothing is sent to a server and the application does no tracking."
    />
  );
}
