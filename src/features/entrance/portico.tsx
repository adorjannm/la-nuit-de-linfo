/**
 * Original SVG facade for the entrance (decorative): a six-column temple front at night, one
 * column per gallery. Floodlights below light the shafts and the frieze from beneath, the cella
 * wall stays in shadow and the open doorway glows. The page's <h1> is laid over the frieze in
 * HTML (see FRIEZE), so the inscription stays real, selectable, translatable text.
 *
 * Drawn in a fixed 1200 × 640 frame; the parent keeps that aspect ratio so the HTML overlay
 * lines up. Ground and the lowest step run far past the frame so wide screens never show an edge.
 */
export const FACADE = { width: 1200, height: 640 } as const;

/** Frieze band in frame units: where the carved inscription sits. */
export const FRIEZE = { x: 80, y: 169, w: 1040, h: 64 } as const;

const COLUMN_XS = [130, 318, 506, 694, 882, 1070] as const;
const SHAFT_TOP = 275;
const SHAFT_BOTTOM = 508;
const BUILDING = 'M70 150 L600 48 L1130 150 L1150 150 L1150 525 L50 525 L50 150 Z';

function Column({ cx }: { cx: number }) {
  return (
    <g>
      {/* Shaft with a slight taper, lit from below, then shaded at both edges for roundness. */}
      <polygon
        points={`${cx - 25},${SHAFT_TOP} ${cx + 25},${SHAFT_TOP} ${cx + 29},${SHAFT_BOTTOM} ${cx - 29},${SHAFT_BOTTOM}`}
        fill="url(#facade-shaft)"
      />
      <polygon
        points={`${cx - 25},${SHAFT_TOP} ${cx + 25},${SHAFT_TOP} ${cx + 29},${SHAFT_BOTTOM} ${cx - 29},${SHAFT_BOTTOM}`}
        fill="url(#facade-round)"
      />
      <g stroke="#4a3f2e" strokeOpacity="0.28" strokeWidth="1.4">
        {[-14, -5, 5, 14].map((dx) => (
          <line key={dx} x1={cx + dx * 0.9} y1={SHAFT_TOP + 6} x2={cx + dx} y2={SHAFT_BOTTOM - 4} />
        ))}
      </g>
      {/* Capital: abacus and echinus */}
      <rect x={cx - 38} y={255} width={76} height={8} fill="#c9bb9f" />
      <path d={`M${cx - 33} 263 H${cx + 33} L${cx + 26} 275 H${cx - 26} Z`} fill="#b5a68a" />
      {/* Base */}
      <rect x={cx - 34} y={SHAFT_BOTTOM} width={68} height={9} fill="#eadfc6" />
      <rect x={cx - 38} y={SHAFT_BOTTOM + 9} width={76} height={8} fill="#f3e9d3" />
    </g>
  );
}

export function Portico({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${FACADE.width} ${FACADE.height}`}
      className={className}
      overflow="visible"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="facade-pediment" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d735f" />
          <stop offset="1" stopColor="#cdbfa3" />
        </linearGradient>
        <linearGradient id="facade-tympanum" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f473a" />
          <stop offset="1" stopColor="#9d907a" />
        </linearGradient>
        <linearGradient id="facade-frieze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cbbda1" />
          <stop offset="1" stopColor="#efe5cf" />
        </linearGradient>
        <linearGradient id="facade-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12110e" />
          <stop offset="1" stopColor="#2c2922" />
        </linearGradient>
        <linearGradient id="facade-shaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f846e" />
          <stop offset="0.55" stopColor="#d6c9ad" />
          <stop offset="1" stopColor="#f6edd8" />
        </linearGradient>
        <linearGradient id="facade-round" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.32" />
          <stop offset="0.38" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id="facade-door" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3d6" />
          <stop offset="0.6" stopColor="#f3cf8a" />
          <stop offset="1" stopColor="#c99a52" />
        </linearGradient>
        <radialGradient id="facade-spill" cx="0.5" cy="0.3" r="0.6">
          <stop offset="0" stopColor="#ffe1a8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe1a8" stopOpacity="0" />
        </radialGradient>
        <clipPath id="facade-steps-clip">
          <rect x="0" y="525" width="1200" height="36" />
        </clipPath>
        <radialGradient id="facade-uplight" cx="0.5" cy="1" r="0.75">
          <stop offset="0" stopColor="#ffe1a8" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffe1a8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ground: the plaza continues past the frame on both sides. */}
      <rect x="-3000" y="579" width="7200" height="400" fill="#1e1d19" />
      <rect x="-3000" y="561" width="7200" height="18" fill="#3a362d" />
      <rect x="-3000" y="561" width="7200" height="1.5" fill="#6b6251" />

      {/* Cella wall in shadow, with the warm pools the floodlights throw up it. */}
      <rect x="80" y="255" width="1040" height="270" fill="url(#facade-wall)" />
      {COLUMN_XS.slice(0, -1).map((x, i) => (
        <rect
          key={x}
          x={x + 30}
          y="330"
          width={COLUMN_XS[i + 1] - x - 60}
          height="195"
          fill="url(#facade-uplight)"
          className="floodlight"
        />
      ))}

      {/* Open doorway */}
      <rect x="526" y="331" width="148" height="194" fill="#3b3428" />
      <g className="doorway-light">
        <rect x="540" y="345" width="120" height="180" fill="url(#facade-door)" />
        <rect x="540" y="345" width="120" height="3" fill="#fff8e8" fillOpacity="0.8" />
      </g>
      <rect x="520" y="323" width="160" height="8" fill="var(--museum-brass)" />

      {/* Entablature: cornice, frieze (inscription band) and architrave */}
      <polygon points="70,150 600,48 1130,150" fill="url(#facade-pediment)" />
      <polygon points="128,141 600,62 1072,141" fill="url(#facade-tympanum)" />
      <polyline points="70,150 600,48 1130,150" fill="none" stroke="#e2d6bc" strokeWidth="3" />
      <rect x="50" y="150" width="1100" height="16" fill="#e7dcc3" />
      <rect x="50" y="166" width="1100" height="3" fill="#5e5546" />
      <rect x={FRIEZE.x} y={FRIEZE.y} width={FRIEZE.w} height={FRIEZE.h} fill="url(#facade-frieze)" />
      <rect x="80" y="233" width="1040" height="4" fill="#6b6150" />
      <rect x="80" y="237" width="1040" height="18" fill="#ddd0b5" />

      {COLUMN_XS.map((cx) => (
        <Column key={cx} cx={cx} />
      ))}

      {/* Steps, widening towards the plaza, catching the light from the door. */}
      <rect x="40" y="525" width="1120" height="18" fill="#cfc2a6" />
      <rect x="40" y="525" width="1120" height="2" fill="#f4ead4" />
      <rect x="20" y="543" width="1160" height="18" fill="#a99c82" />
      <rect x="20" y="543" width="1160" height="2" fill="#d8cbb0" />
      <ellipse
        cx="600"
        cy="530"
        rx="340"
        ry="60"
        fill="url(#facade-spill)"
        clipPath="url(#facade-steps-clip)"
        className="doorway-light"
      />

      {/* Before the floodlights come up, the building sits in moonlight. */}
      <g className="nightfall-veil" fill="#141b2a">
        <path d={BUILDING} />
        <rect x="20" y="525" width="1160" height="36" />
      </g>
    </svg>
  );
}
