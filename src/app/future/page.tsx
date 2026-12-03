import type { Metadata } from 'next';
import { RoutePlaceholder } from '@/components/route-placeholder';

export const metadata: Metadata = { title: 'Hall of Tomorrow' };

export default function Page() {
  return (
    <RoutePlaceholder
      title="Hall of Tomorrow"
      owner="D7"
      purpose="Gated personalized exhibition. Locked until all six galleries are complete; the gate is enforced client-side after hydration."
    />
  );
}
