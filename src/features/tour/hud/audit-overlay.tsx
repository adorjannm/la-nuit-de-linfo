'use client';

import { useTourStore } from '../state/tour-store';
import { Dialog } from './dialog';
import styles from './hud.module.css';

/** Data Detective frame: how the 2046 index is calculated. Content arrives with its own issue. */
export function AuditOverlay() {
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  return (
    <Dialog title="Can you trust this result?" kicker="Audit desk" testId="audit-dialog" onClose={closeOverlay}>
      <p className={styles.lead}>
        Every 2046 index in this hall is a sum: the witnessed baseline of a topic, plus the points each of your
        erasures adds or removes. Nothing else goes in, and both futures are fiction.
      </p>
    </Dialog>
  );
}
