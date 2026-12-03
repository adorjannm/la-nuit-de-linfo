import { Component, type ReactNode } from 'react';
import styles from './spatial-room.module.css';

export function RoomUnavailable() {
  return <p className={styles.unavailable} role="status">The spatial view is unavailable. Use the station buttons to continue.</p>;
}

export class SpatialRoomBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <RoomUnavailable /> : this.props.children;
  }
}
