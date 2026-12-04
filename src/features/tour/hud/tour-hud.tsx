'use client';

import type { CSSProperties } from 'react';
import { TOPICS } from '../content';
import { computeFuture } from '../domain/future';
import { ROOM_LAYOUTS, canPass, isTopicRoom } from '../layout';
import { useTourStore } from '../state/tour-store';

const panel: CSSProperties = {
  position: 'fixed',
  top: 12,
  left: 12,
  zIndex: 20,
  maxWidth: 320,
  padding: 12,
  borderRadius: 8,
  background: 'rgb(10 12 16 / 0.82)',
  color: '#f1ebdd',
  font: '14px/1.4 system-ui, sans-serif',
};

/**
 * Minimal working HUD so the engine can be driven end to end from day one.
 * Issue "Tour HUD & overlays" replaces this file; keep the `TourHud` export (no props).
 */
export function TourHud() {
  const started = useTourStore((state) => state.started);
  const location = useTourStore((state) => state.location);
  const travel = useTourStore((state) => state.travel);
  const deletions = useTourStore((state) => state.deletions);
  const overlay = useTourStore((state) => state.overlay);
  const start = useTourStore((state) => state.start);
  const requestMove = useTourStore((state) => state.requestMove);
  const erase = useTourStore((state) => state.erase);
  const restart = useTourStore((state) => state.restart);

  if (!started) {
    return (
      <div style={panel}>
        <h1>MUSEUM 2046</h1>
        <button type="button" onClick={start}>Enter the museum</button>
      </div>
    );
  }

  const room = location.room;
  const topic = isTopicRoom(room) ? TOPICS[room] : null;
  const atGate = topic !== null && travel === null && location.waypoint === 'gate' && deletions[topic.id] === undefined;
  const report = computeFuture(deletions);

  return (
    <div style={panel} data-testid="tour-hud">
      <p role="status">
        {room} · {travel ? `walking to ${travel.waypoint}` : location.waypoint}
      </p>
      <ul>
        {ROOM_LAYOUTS[room].waypoints
          .filter((waypoint) => !waypoint.hidden)
          .map((waypoint) => (
            <li key={waypoint.id}>
              <button
                type="button"
                disabled={waypoint.kind === 'door' && waypoint.doorTo !== undefined && !canPass(room, waypoint.doorTo, deletions)}
                onClick={() => requestMove({ room, waypoint: waypoint.id })}
              >
                {waypoint.label}
              </button>
            </li>
          ))}
      </ul>
      {atGate && topic && (
        <div>
          <p>{topic.dilemma}</p>
          {topic.items.map((item) => (
            <button key={item.id} type="button" onClick={() => erase(topic.id, item.id)}>
              Erase {item.title}
            </button>
          ))}
        </div>
      )}
      {room === 'hall' && (
        <p>
          Witnessed 2046: {report.witnessedScore} · yours: {report.yourScore} · {report.archetype.title}
        </p>
      )}
      {overlay === 'farewell' && (
        <button type="button" onClick={restart}>Restart the visit</button>
      )}
    </div>
  );
}
