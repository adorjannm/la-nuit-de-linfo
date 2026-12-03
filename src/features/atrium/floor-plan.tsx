'use client';

import Link from 'next/link';
import { Lock, LockOpen } from 'lucide-react';
import { canEnterFuture } from '@/domain/completion';
import { galleryRoute, ROUTES } from '@/domain/constants';
import type { GalleryId } from '@/domain/types';
import { YouWereHere } from '@/features/challenges/archive/spots';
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

const roomLabel =
  'absolute flex flex-col items-center justify-center gap-1 p-2 text-center text-charcoal';
const roomName = 'text-[clamp(0.8rem,3.4cqi,1.6rem)] font-medium leading-tight';
const roomMeta = 'flex items-center gap-1.5 text-[clamp(0.7rem,1.6cqi,0.875rem)]';

export function FloorPlan() {
  const hydrated = useIsHydrated();
  const galleries = useVisitorStore(selectGalleries);
  const unlocked = useVisitorStore(canEnterFuture);
  const hallOpen = hydrated && unlocked;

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
            <line x1="0" y1="0" x2="0" y2="14" stroke="var(--museum-brass)" strokeOpacity="0.45" strokeWidth="2" />
          </pattern>
        </defs>

        {/* Wall mass (poché) */}
        <rect x="16" y="16" width="968" height="868" fill="var(--museum-stone)" />
        <rect
          x="16"
          y="16"
          width="968"
          height="868"
          fill="none"
          stroke="var(--museum-line)"
          strokeWidth="2"
        />

        {/*
          Gallery floors: a 15% accent tint (keeps ink-muted labels >= 5:1) and an inlaid border
          in full colour that thickens once the gallery is complete.
        */}
        {GALLERY_DIRECTORY.map(({ id, accent }) => {
          const r = ROOMS[id];
          const done = hydrated && getGalleryStatus(galleries[id]) === 'complete';
          return (
            <g key={id}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="var(--museum-ivory)" />
              <rect
                x={r.x}
                y={r.y}
                width={r.w}
                height={r.h}
                fill={accent}
                fillOpacity={0.15}
              />
              <rect
                x={r.x + 14}
                y={r.y + 14}
                width={r.w - 28}
                height={r.h - 28}
                fill="none"
                stroke={accent}
                strokeWidth={done ? 7 : 2}
              />
            </g>
          );
        })}

        {/* Atrium: rotunda with a ring of floor inlay */}
        <rect
          x={ATRIUM.x}
          y={ATRIUM.y}
          width={ATRIUM.w}
          height={ATRIUM.h}
          fill="var(--museum-limestone)"
        />
        <circle cx="500" cy="450" r="124" fill="var(--museum-ivory)" />
        <circle cx="500" cy="450" r="124" fill="none" stroke="var(--museum-brass)" strokeWidth="2" />
        <circle
          cx="500"
          cy="450"
          r="104"
          fill="none"
          stroke="var(--museum-stone)"
          strokeWidth="1.5"
          strokeDasharray="3 7"
        />

        {/* Hall of Tomorrow: circular room with six plinths */}
        <rect x={HALL.x} y={HALL.y} width={HALL.w} height={HALL.h} fill="var(--museum-stone)" />
        <circle
          cx="500"
          cy="161"
          r="118"
          fill={hallOpen ? 'var(--museum-ivory)' : 'url(#plan-hatch)'}
          stroke="var(--museum-brass)"
          strokeWidth="3"
        />
        {hallOpen ? (
          <circle cx="500" cy="161" r="118" fill="var(--museum-brass)" fillOpacity="0.18" />
        ) : null}
        {Array.from({ length: 6 }, (_, i) => {
          const angle = (Math.PI / 3) * i - Math.PI / 2;
          return (
            <rect
              key={i}
              x={500 + Math.cos(angle) * 102 - 6}
              y={161 + Math.sin(angle) * 102 - 6}
              width="12"
              height="12"
              fill="var(--museum-brass)"
            />
          );
        })}

        {/* Entrance hall with four columns */}
        <rect
          x={ENTRANCE.x}
          y={ENTRANCE.y}
          width={ENTRANCE.w}
          height={ENTRANCE.h}
          fill="var(--museum-limestone)"
        />
        {[410, 470, 530, 590].map((cx) => (
          <circle key={cx} cx={cx} cy="800" r="11" fill="var(--museum-stone)" />
        ))}

        {/* Openings */}
        {DOORS.map((d) => (
          <rect key={`${d.x}-${d.y}`} x={d.x} y={d.y} width={d.w} height={d.h} fill="var(--museum-ivory)" />
        ))}
        <rect
          x={HALL_DOOR.x}
          y={HALL_DOOR.y}
          width={HALL_DOOR.w}
          height={HALL_DOOR.h}
          fill={hallOpen ? 'var(--museum-ivory)' : 'var(--museum-stone)'}
        />
        {hallOpen ? null : (
          <line x1="470" y1="296" x2="530" y2="296" stroke="var(--museum-brass-deep)" strokeWidth="4" />
        )}

        {/* Front steps */}
        {[888, 894].map((y) => (
          <line key={y} x1="430" y1={y} x2="570" y2={y} stroke="var(--museum-line)" strokeWidth="2" />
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
                  className={`${roomLabel} transition-colors outline-offset-[-3px] hover:bg-charcoal/5`}
                >
                  <span className={roomName}>{name}</span>
                  <span className="hidden text-sm text-ink-muted @md:block">{topic}</span>
                  {hydrated ? (
                    <span className={roomMeta}>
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
                className={`${roomLabel} transition-colors outline-offset-[-3px] hover:bg-charcoal/5`}
              >
                <span className={roomName}>Hall of Tomorrow</span>
                <span className={roomMeta}>
                  <LockOpen aria-hidden="true" className="size-[1.1em] shrink-0" />
                  <span className="sr-only @md:not-sr-only">Open</span>
                </span>
              </Link>
            ) : (
              <div style={position(HALL)} className={roomLabel}>
                <span className={roomName}>Hall of Tomorrow</span>
                <span className={roomMeta}>
                  <Lock aria-hidden="true" className="size-[1.1em] shrink-0" />
                  <span className="sr-only @md:not-sr-only">Locked</span>
                </span>
                {/* Bug dans la matrice fault (features/challenges/archive); gone once the Hall opens. */}
                <YouWereHere />
              </div>
            )}
          </li>
          <li>
            <Link
              href={ROUTES.entrance}
              style={position(ENTRANCE)}
              className={`${roomLabel} justify-start pt-[6%] transition-colors outline-offset-[-3px] hover:bg-charcoal/5`}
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
        <span className="text-[clamp(0.7rem,1.6cqi,0.875rem)] text-ink-muted">You are here</span>
      </div>
    </div>
  );
}
