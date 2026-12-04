'use client';

import { useEffect, useState } from 'react';
import { TOPIC_IDS } from '@/features/tour/contracts';
import { TOPICS } from '@/features/tour/content';
import { AuditOverlay } from '@/features/tour/hud/audit-overlay';
import { hydrateTourStore, useTourStore } from '@/features/tour/state/tour-store';

/** Private preview of the audit desk. `?demo=1` erases the first item of every room first. */
export default function AuditLabPage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    void hydrateTourStore().then(() => {
      if (new URLSearchParams(window.location.search).get('demo') === '1') {
        const { erase } = useTourStore.getState();
        for (const topic of TOPIC_IDS) erase(topic, TOPICS[topic].items[0].id);
      }
      if (alive) setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main style={{ minHeight: '100dvh', background: '#07080c' }}>
      {ready ? <AuditOverlay /> : <p style={{ color: '#f1ebdd', padding: 20 }}>Loading the audit desk…</p>}
    </main>
  );
}
