import type { Metadata } from 'next';
import { RoutePlaceholder } from '@/components/route-placeholder';

export const metadata: Metadata = { title: 'Challenges' };

export default function Page() {
  return (
    <RoutePlaceholder
      title="Challenges"
      owner="D1"
      purpose="Jury entry points and actual deliverables for the selected partner challenges."
    />
  );
}
