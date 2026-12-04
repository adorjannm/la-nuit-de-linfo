'use client';

import { useEffect } from 'react';
import { TOPICS } from '@/features/tour/content';
import { isTopicRoom } from '@/features/tour/layout';
import { TourMascotBridge } from '@/features/tour/mascot/tour-mascot-bridge';
import { hydrateTourStore, useTourStore } from '@/features/tour/state/tour-store';
import { useInstantTravel } from '@/features/tour/state/use-instant-travel';

const buttonStyle = {
  minBlockSize: '2.75rem',
  padding: '0.4rem 0.9rem',
  border: '1px solid rgb(111 214 255 / 0.4)',
  borderRadius: '0.5rem',
  background: 'rgb(111 214 255 / 0.1)',
  color: '#e8f3ed',
  cursor: 'pointer',
} as const;

/** Private preview: drives the tour store with buttons so every AURA situation can be triggered. */
export default function MascotLab() {
  useInstantTravel(true, 300);
  useEffect(() => {
    void hydrateTourStore();
  }, []);
  const location = useTourStore((state) => state.location);
  const started = useTourStore((state) => state.started);
  const seen = useTourStore((state) => state.seenItems.length);
  const overlay = useTourStore((state) => state.overlay);

  const store = () => useTourStore.getState();
  const room = location.room;

  const actions: { label: string; run: () => void }[] = [
    { label: 'Start the visit', run: () => store().start() },
    { label: 'Jump to the first gallery', run: () => store().teleport({ room: 'planet', waypoint: 'entry' }) },
    { label: 'Walk to exhibit 1', run: () => store().requestMove({ room, waypoint: 'item-0' }) },
    { label: 'Walk to exhibit 2', run: () => store().requestMove({ room, waypoint: 'item-1' }) },
    { label: 'Walk to the gate', run: () => store().requestMove({ room, waypoint: 'gate' }) },
    { label: 'Try the sealed exit', run: () => store().requestMove({ room, waypoint: 'exit' }) },
    {
      label: 'Erase the first exhibit here',
      run: () => {
        if (isTopicRoom(room)) store().erase(room, TOPICS[room].items[0].id);
      },
    },
    { label: 'Jump to the Hall', run: () => store().teleport({ room: 'hall', waypoint: 'entry' }) },
    { label: 'Jump to the shop', run: () => store().teleport({ room: 'shop', waypoint: 'entry' }) },
    { label: 'Restart', run: () => store().restart() },
  ];

  return (
    <main
      style={{
        minBlockSize: '100dvh',
        padding: '2rem',
        background: 'radial-gradient(circle at 30% 20%, #142232, #05080d 70%)',
        color: '#e8f3ed',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <TourMascotBridge />
      <h1 style={{ fontSize: '1.6rem', marginBlockEnd: '0.5rem' }}>AURA lab</h1>
      <p style={{ marginBlockEnd: '1rem', color: '#c1d9cb' }} role="status">
        {started ? 'Visiting' : 'Not started'} · {location.room} / {location.waypoint} · {seen} seen
        {overlay ? ` · overlay: ${overlay}` : ''}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', maxInlineSize: '48rem' }}>
        {actions.map((action) => (
          <button key={action.label} type="button" style={buttonStyle} onClick={action.run}>
            {action.label}
          </button>
        ))}
      </div>
    </main>
  );
}
