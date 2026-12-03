import type { Metadata } from 'next';
import { RoutePlaceholder } from '@/components/route-placeholder';

export const metadata: Metadata = { title: 'Sources' };

export default function Page() {
  return (
    <RoutePlaceholder
      title="Sources"
      owner="D5 / D6"
      purpose="Scientific sources and scenario methodology."
    />
  );
}
