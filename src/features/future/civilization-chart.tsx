import { BUDGET_TOTAL, GALLERY_IDS } from '@/domain/constants';
import type { Outcome } from '@/domain/types';
import { galleryTitle, HALL_GALLERIES, strategyLabel, TIER_LABELS, TIER_LEVEL } from './gallery-registry';

const SECTOR = 360 / GALLERY_IDS.length;
const GAP = 1.6;
const CORE = 34;
const RING = 17;
const RING_WIDTH = 14;
const RINGS = 4; // ring 0 = chosen path, rings 1–3 = investment tiers
const LABEL_RADIUS = 122;

function point(radius: number, degrees: number): [number, number] {
  const rad = (degrees * Math.PI) / 180;
  return [radius * Math.cos(rad), radius * Math.sin(rad)];
}

function annularSector(inner: number, outer: number, start: number, end: number): string {
  const [x0, y0] = point(outer, start);
  const [x1, y1] = point(outer, end);
  const [x2, y2] = point(inner, end);
  const [x3, y3] = point(inner, start);
  const f = (n: number) => n.toFixed(2);
  return [
    `M ${f(x0)} ${f(y0)}`,
    `A ${outer} ${outer} 0 0 1 ${f(x1)} ${f(y1)}`,
    `L ${f(x2)} ${f(y2)}`,
    `A ${inner} ${inner} 0 0 0 ${f(x3)} ${f(y3)}`,
    'Z',
  ].join(' ');
}

/**
 * Central "civilization" diagram: one sector per gallery in Hall order. The inner ring marks the
 * chosen path; up to three outer rings light up with the investment tier. Decorative geometry is
 * paired with a text description for assistive technology.
 */
export function CivilizationChart({ outcomes, spent }: { outcomes: Outcome[]; spent: number }) {
  const byGallery = new Map(outcomes.map((o) => [o.galleryId, o]));
  const description = GALLERY_IDS.map((id) => {
    const outcome = byGallery.get(id);
    return outcome
      ? `${galleryTitle(id)}: ${strategyLabel(id, outcome.scenario.strategyId)}, ${TIER_LABELS[outcome.tier].toLowerCase()} (${outcome.investment} credits).`
      : `${galleryTitle(id)}: no choice yet.`;
  }).join(' ');

  return (
    <svg
      viewBox="-200 -150 400 300"
      role="img"
      aria-labelledby="civ-title civ-desc"
      className="mx-auto w-full max-w-xl"
    >
      <title id="civ-title">Your world in 2046</title>
      <desc id="civ-desc">{description}</desc>

      <circle r={CORE + RING * RINGS + 4} fill="none" stroke="var(--museum-brass)" strokeOpacity={0.35} />

      {GALLERY_IDS.map((id, index) => {
        const outcome = byGallery.get(id);
        const accent = HALL_GALLERIES[id]?.theme.accent ?? 'var(--museum-forest)';
        const level = outcome ? TIER_LEVEL[outcome.tier] : -1;
        const start = -90 + index * SECTOR + GAP;
        const end = start + SECTOR - GAP * 2;
        const mid = (start + end) / 2;
        const [lx, ly] = point(LABEL_RADIUS, mid);
        const anchor = Math.abs(lx) < 12 ? 'middle' : lx > 0 ? 'start' : 'end';

        return (
          <g key={id}>
            {Array.from({ length: RINGS }, (_, ring) => {
              const inner = CORE + ring * RING;
              const lit = ring === 0 ? level >= 0 : ring <= level;
              return (
                <path
                  key={ring}
                  d={annularSector(inner, inner + RING_WIDTH, start, end)}
                  fill={lit ? accent : 'transparent'}
                  fillOpacity={ring === 0 ? 0.45 : 0.9}
                  stroke={lit ? accent : 'var(--museum-stone)'}
                  strokeWidth={0.8}
                  className="transition-[fill,fill-opacity] duration-700"
                />
              );
            })}
            <text
              x={lx}
              y={ly}
              textAnchor={anchor}
              dominantBaseline="middle"
              className="fill-charcoal font-serif"
              fontSize={9.5}
            >
              {galleryTitle(id).replace(/^The /, '')}
            </text>
            <text
              x={lx}
              y={ly + 11}
              textAnchor={anchor}
              dominantBaseline="middle"
              className="fill-charcoal/70"
              fontSize={7}
            >
              {outcome ? TIER_LABELS[outcome.tier] : 'No choice'}
            </text>
          </g>
        );
      })}

      <circle r={CORE - 4} fill="var(--museum-ivory)" stroke="var(--museum-brass)" strokeWidth={1.5} />
      <text y={-3} textAnchor="middle" className="fill-charcoal font-serif" fontSize={15}>
        2046
      </text>
      <text y={11} textAnchor="middle" className="fill-charcoal/70" fontSize={6.5}>
        {spent}/{BUDGET_TOTAL} credits
      </text>
    </svg>
  );
}
