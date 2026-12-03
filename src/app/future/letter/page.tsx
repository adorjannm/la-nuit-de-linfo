import type { Metadata } from 'next';
import { RoutePlaceholder } from '@/components/route-placeholder';

export const metadata: Metadata = { title: 'Letter from 2046' };

export default function Page() {
  return (
    <RoutePlaceholder
      title="Letter from 2046"
      owner="D7"
      purpose="Gated personalized, printable letter. Locked until all six galleries are complete."
    />
  );
}
