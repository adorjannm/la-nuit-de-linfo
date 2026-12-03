import type { Metadata } from 'next';
import { RoutePlaceholder } from '@/components/route-placeholder';

export const metadata: Metadata = { title: 'Council' };

export default function Page() {
  return (
    <RoutePlaceholder
      title="Council"
      owner="D7"
      purpose="Budget and strategy review: spent and remaining credits across the six galleries."
    />
  );
}
