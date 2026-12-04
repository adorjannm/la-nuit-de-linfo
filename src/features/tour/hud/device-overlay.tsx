'use client';

import { useTourStore } from '../state/tour-store';
import { Dialog } from './dialog';
import styles from './hud.module.css';

/** Connected device frame. Content arrives with its own issue. */
export function DeviceOverlay() {
  const closeOverlay = useTourStore((state) => state.closeOverlay);
  return (
    <Dialog title="The museum's device" kicker="Lab" testId="device-dialog" onClose={closeOverlay}>
      <p className={styles.lead}>No device is connected to this visit yet, so there is nothing live to show here.</p>
    </Dialog>
  );
}
