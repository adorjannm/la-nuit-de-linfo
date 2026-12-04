'use client';

import Link from 'next/link';
import { Lock, LockOpen } from 'lucide-react';
import { canEnterFuture } from '@/domain/completion';
import { galleryRoute, ROUTES } from '@/domain/constants';
import type { GalleryId } from '@/domain/types';
import {
  OPEN_HALL_MARKER_ROOM,
  YouWereHere,
  YouWereHereInOpenHall,
  useYouWereHereInOpenHall,
} from '@/features/challenges/archive/spots';
import { useIsHydrated } from '@/state/hydration';
import { selectGalleries, useVisitorStore } from '@/state/visitor-store';
import { GALLERY_DIRECTORY } from './gallery-directory';
import { GALLERY_STATUS_LABEL, getGalleryStatus } from './progress';
import { STATUS_ICON } from './status-icon';

/*
 * Nine-square plan (viewBox 1000 × 900): the atrium rotunda in the centre, the Hall of
 * Tomorrow to the north, the entrance to the south and three galleries in each wing.
 * The SVG is decorative; every interactive target is an HTML link laid over its room.
 */
const VIEW = { width: 1000, height: 900 } as const;
const COLS = { west: [36, 336], centre: [356, 644], east: [664, 964] } as const;
const ROWS = { north: [36, 286], middle: [306, 594], south: [614, 864] } as const;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function cell(col: keyof typeof COLS, row: keyof typeof ROWS): Rect {
  const [x0, x1] = COLS[col];
  const [y0, y1] = ROWS[row];
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

const ROOMS: Record<GalleryId, Rect> = {
  planet: cell('west', 'north'),
  'human-body': cell('west', 'middle'),
  'human-mind': cell('west', 'south'),
  'beyond-earth': cell('east', 'north'),
  'living-together': cell('east', 'middle'),
  essentials: cell('east', 'south'),
};
const HALL = cell('centre', 'north');
const ATRIUM = cell('centre', 'middle');
const ENTRANCE = cell('centre', 'south');

/** Openings through the walls, drawn in floor colour. */
const DOORS: readonly Rect[] = [
  { x: 470, y: 594, w: 60, h: 20 }, // atrium ↔ entrance
  { x: 336, y: 420, w: 20, h: 60 }, // atrium ↔ west wing
  { x: 644, y: 420, w: 20, h: 60 }, // atrium ↔ east wing
  { x: 156, y: 286, w: 60, h: 20 },
  { x: 156, y: 594, w: 60, h: 20 },
  { x: 784, y: 286, w: 60, h: 20 },
  { x: 784, y: 594, w: 60, h: 20 },
  { x: 460, y: 864, w: 80, h: 20 }, // street door
];
const HALL_DOOR: Rect = { x: 470, y: 286, w: 60, h: 20 };

function position(rect: Rect) {
  return {
    left: `${(rect.x / VIEW.width) * 100}%`,
    top: `${(rect.y / VIEW.height) * 100}%`,
    width: `${(rect.w / VIEW.width) * 100}%`,
    height: `${(rect.h / VIEW.height) * 100}%`,
  };
}

// Colour is set per room: ivory on the dark floors, charcoal on the lit Hall.
const roomLabel =
  'absolute flex flex-col items-center justify-center gap-1 px-[2.5cqi] py-2 text-center';
const roomName = 'text-[clamp(0.8rem,3.3cqi,1.55rem)] font-medium leading-tight';
const roomTopic = 'text-[clamp(0.7rem,1.9cqi,0.9rem)] leading-snug text-ink-soft';
const roomMeta = 'flex items-center gap-1.5 text-[clamp(0.7rem,1.7cqi,0.875rem)]';
const roomHover = 'transition-colors outline-offset-[-3px] hover:bg-white/[0.06]';

export function FloorPlan() {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const unlocked = useVisitorStore(canEnterFuture);
  const hallOpen = hydrated && unlocked;
  // Bug dans la matrice: the open Hall keeps its "You were here" fault until it is found.
  const hallMarker = useYouWereHereInOpenHall(hallOpen);

  return (
    <div className="@container relative aspect-[10/9] w-full select-none">
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <pattern
            id="plan-hatch"
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="14" stroke="var(--museum-brass)" strokeOpacity="0.5" strokeWidth="2" />
          </pattern>
          <radialGradient id="plan-lamp" cx="0.5" cy="0.5" r="0.6">
            <stop offset="0" stopColor="var(--museum-lamp)" stopOpacity="0.3" />
            <stop offset="1" stopColor="var(--museum-lamp)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="plan-hall-open" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset="0.75" stopColor="var(--museum-ivory)" />
            <stop offset="1" stopColor="#e8d6a8" />
          </radialGradient>
        </defs>

        {/* Wall mass (poché), drawn as dressed stone with a brass rule round the building. */}
        <rect x="16" y="16" width="968" height="868" fill="#34302a" />
        <rect
          x="16"
          y="16"
          width="968"
          height="868"
          fill="none"
          stroke="var(--museum-brass)"
          strokeOpacity="0.7"
          strokeWidth="2"
        />

        {/*
          Gallery floors in each room's own wall colour, with an inlaid border in its accent.
          A complete gallery is lit: a warm pool of light and a brass inlay.
        */}
        {GALLERY_DIRECTORY.map(({ id, wall, accent }) => {
          const r = ROOMS[id];
          const done = hydrated && getGalleryStatus(galleries[id]) === 'complete';
          return (
            <g key={id}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={wall} />
              {done ? <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="url(#plan-lamp)" /> : null}
              <rect
                x={r.x + 14}
                y={r.y + 14}
                width={r.w - 28}
                height={r.h - 28}
                fill="none"
                stroke={done ? 'var(--museum-brass-light)' : accent}
                strokeOpacity={done ? 1 : 0.9}
                strokeWidth={done ? 5 : 2}
              />
            </g>
          );
        })}

        {/* Atrium: rotunda with a ring of floor inlay */}
        <rect x={ATRIUM.x} y={ATRIUM.y} width={ATRIUM.w} height={ATRIUM.h} fill="#26241e" />
        <circle cx="500" cy="450" r="124" fill="#2e2b24" />
        <circle cx="500" cy="450" r="124" fill="none" stroke="var(--museum-brass)" strokeWidth="2" />
        <circle
          cx="500"
          cy="450"
          r="104"
          fill="none"
          stroke="var(--museum-night-rule-strong)"
          strokeWidth="1.5"
          strokeDasharray="3 7"
        />

        {/* Hall of Tomorrow: circular room with six plinths, sealed until all six are complete. */}
        <rect x={HALL.x} y={HALL.y} width={HALL.w} height={HALL.h} fill="#26241e" />
        <circle
          cx="500"
          cy="161"
          r="118"
          fill={hallOpen ? 'url(#plan-hall-open)' : 'url(#plan-hatch)'}
          stroke={hallOpen ? 'var(--museum-gold)' : 'var(--museum-brass)'}
          strokeWidth="3"
        />
        {Array.from({ length: 6 }, (_, i) => {
          const angle = (Math.PI / 3) * i - Math.PI / 2;
          return (
            <rect
              key={i}
              x={500 + Math.cos(angle) * 102 - 6}
              y={161 + Math.sin(angle) * 102 - 6}
              width="12"
              height="12"
              fill={hallOpen ? 'var(--museum-gold)' : 'var(--museum-brass)'}
            />
          );
        })}

        {/* Entrance hall with four columns */}
        <rect x={ENTRANCE.x} y={ENTRANCE.y} width={ENTRANCE.w} height={ENTRANCE.h} fill="#26241e" />
        {[410, 470, 530, 590].map((cx) => (
          <circle key={cx} cx={cx} cy="800" r="11" fill="#4a4538" />
        ))}

        {/* Openings */}
        {DOORS.map((d) => (
          <rect key={`${d.x}-${d.y}`} x={d.x} y={d.y} width={d.w} height={d.h} fill="#26241e" />
        ))}
        <rect
          x={HALL_DOOR.x}
          y={HALL_DOOR.y}
          width={HALL_DOOR.w}
          height={HALL_DOOR.h}
          fill={hallOpen ? '#26241e' : '#34302a'}
        />
        {hallOpen ? null : (
          <line x1="470" y1="296" x2="530" y2="296" stroke="var(--museum-brass-light)" strokeWidth="4" />
        )}

        {/* Front steps */}
        {[888, 894].map((y) => (
          <line key={y} x1="430" y1={y} x2="570" y2={y} stroke="var(--museum-brass)" strokeWidth="2" />
        ))}
      </svg>

      <nav aria-label="Floor plan" className="absolute inset-0">
        <ul>
          {GALLERY_DIRECTORY.map(({ id, name, topic }) => {
            const status = getGalleryStatus(galleries[id]);
            const Icon = STATUS_ICON[status];
            return (
              <li key={id}>
                <Link
                  href={galleryRoute(id)}
                  style={position(ROOMS[id])}
                  className={`${roomLabel} ${roomHover} text-ink`}
                >
                  <span className={roomName}>{name}</span>
                  <span className={`hidden @md:block ${roomTopic}`}>{topic}</span>
                  {hydrated ? (
                    <span className={`${roomMeta} text-ink-soft`}>
                      <Icon aria-hidden="true" className="size-[1.1em] shrink-0" />
                      <span className="sr-only @md:not-sr-only">{GALLERY_STATUS_LABEL[status]}</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
          <li>
            {hallOpen ? (
              <Link
                href={ROUTES.future}
                style={position(HALL)}
                className={`${roomLabel} ${roomHover} text-charcoal ${hallMarker ? OPEN_HALL_MARKER_ROOM : ''}`}
              >
                <span className={`${roomName} max-w-[20cqi]`}>Hall of Tomorrow</span>
                <span className={roomMeta}>
                  <LockOpen aria-hidden="true" className="size-[1.1em] shrink-0" />
                  <span className="sr-only @md:not-sr-only">Open</span>
                </span>
              </Link>
            ) : (
              <div style={position(HALL)} className={`${roomLabel} text-ink`}>
                <span className={`${roomName} max-w-[20cqi] rounded-[2px] bg-night/80 px-1`}>
                  Hall of Tomorrow
                </span>
                <span className={`${roomMeta} rounded-[2px] bg-night/80 px-1 text-ink-soft`}>
                  <Lock aria-hidden="true" className="size-[1.1em] shrink-0" />
                  <span className="sr-only @md:not-sr-only">Locked</span>
                </span>
                {/* Bug dans la matrice fault (features/challenges/archive). */}
                <YouWereHere />
              </div>
            )}
            {/* The same fault in the open Hall, beside its link, until it is found. */}
            {hallMarker ? <YouWereHereInOpenHall style={position(HALL)} /> : null}
          </li>
          <li>
            <Link
              href={ROUTES.entrance}
              style={position(ENTRANCE)}
              className={`${roomLabel} ${roomHover} justify-start pt-[6%] text-ink`}
            >
              <span className={roomName}>Entrance</span>
            </Link>
          </li>
        </ul>
      </nav>

      {/* Wayfinding marker; the page heading already says where the visitor is. */}
      <div
        aria-hidden="true"
        style={position(ATRIUM)}
        className="pointer-events-none absolute flex flex-col items-center justify-center text-center"
      >
        <span className={roomName}>Atrium</span>
        <span className="text-[clamp(0.7rem,1.7cqi,0.875rem)] text-highlight">You are here</span>
      </div>
    </div>
  );
}
