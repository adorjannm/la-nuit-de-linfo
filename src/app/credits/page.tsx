import type { Metadata } from 'next';
import { RoutePlaceholder } from '@/components/route-placeholder';

export const metadata: Metadata = { title: 'Credits' };

export default function Page() {
  return (
    <RoutePlaceholder
      title="Credits"
      owner="D5 / D6"
      purpose="Asset authors, licenses, sources and modifications, derived from the asset registry."
    />
  );
}
