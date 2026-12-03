/**
 * Original SVG portico for the entrance hero (decorative): limestone piers in front of a shaded
 * loggia, a wider central bay with the recessed, lit doorway, and three steps.
 *
 * The drawing is far wider than any screen (aspect ~9.5:1), so `slice` always scales it to the
 * element's height: the whole doorway stays visible at every size and only outer piers crop.
 * The doorway bay is drawn in a 1200-wide frame centred in the full width.
 */
const WIDTH = 3600;
const BAY_OFFSET = (WIDTH - 1200) / 2;
const PIER_W = 40;
const PIER_SPACING = 130;
/** Piers continue outwards from either side of the doorway bay (frame x 430 and 730). */
const PIER_XS = Array.from({ length: Math.ceil(WIDTH / 2 / PIER_SPACING) }, (_, i) => [
  BAY_OFFSET + 430 - i * PIER_SPACING,
  BAY_OFFSET + 730 + i * PIER_SPACING,
])
  .flat()
  .filter((x) => x > -PIER_W && x < WIDTH);

export function Portico({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${WIDTH} 380`}
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="portico-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2d2b" />
          <stop offset="1" stopColor="#3d3d37" />
        </linearGradient>
        <linearGradient id="portico-pier" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--museum-limestone)" />
          <stop offset="0.55" stopColor="var(--museum-stone)" />
          <stop offset="1" stopColor="#c4b59c" />
        </linearGradient>
        <linearGradient id="portico-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7ecd3" />
          <stop offset="0.7" stopColor="var(--museum-brass)" />
          <stop offset="1" stopColor="#8a7350" />
        </linearGradient>
        <radialGradient id="portico-spill" cx="0.5" cy="1" r="0.6">
          <stop offset="0" stopColor="#f1e2bf" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f1e2bf" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Loggia in shadow behind the piers */}
      <rect x="0" y="0" width={WIDTH} height="320" fill="url(#portico-shade)" />
      {/* Coffer lines on the loggia ceiling */}
      <rect x="0" y="0" width={WIDTH} height="14" fill="#151817" />

      <g transform={`translate(${BAY_OFFSET} 0)`}>
        {/* Recessed doorway: deep surround, soffit and jambs catching the light from inside */}
        <rect x="500" y="50" width="200" height="270" fill="#1d1f1e" />
        <polygon points="500,50 700,50 684,66 516,66" fill="#262826" />
        <polygon points="500,50 516,66 516,320 500,320" fill="#4a463c" />
        <polygon points="700,50 684,66 684,320 700,320" fill="#35342e" />

        {/* Door leaves and the light they throw onto the floor */}
        <g className="doorway-light">
          <rect x="516" y="66" width="168" height="254" fill="url(#portico-light)" />
          <ellipse cx="600" cy="322" rx="260" ry="60" fill="url(#portico-spill)" />
        </g>
        <g fill="none" stroke="#8a7350" strokeOpacity="0.55" strokeWidth="1.5">
          <rect x="530" y="84" width="56" height="96" />
          <rect x="530" y="196" width="56" height="108" />
          <rect x="614" y="84" width="56" height="96" />
          <rect x="614" y="196" width="56" height="108" />
        </g>
        <line x1="600" y1="66" x2="600" y2="320" stroke="#8a7350" strokeWidth="2" />
        <rect x="492" y="42" width="216" height="8" fill="var(--museum-brass)" />
      </g>

      {/* Piers */}
      {PIER_XS.map((x) => (
        <g key={x}>
          <rect x={x} y="0" width={PIER_W} height="320" fill="url(#portico-pier)" />
          <rect x={x - 6} y="300" width={PIER_W + 12} height="20" fill="var(--museum-stone)" />
        </g>
      ))}

      {/* Steps */}
      <rect x="0" y="320" width={WIDTH} height="20" fill="var(--museum-limestone)" />
      <rect x="0" y="340" width={WIDTH} height="20" fill="var(--museum-stone)" />
      <rect x="0" y="360" width={WIDTH} height="20" fill="#cbbda5" />
      <line x1="0" y1="320" x2={WIDTH} y2="320" stroke="var(--museum-line)" strokeWidth="1" />
    </svg>
  );
}
