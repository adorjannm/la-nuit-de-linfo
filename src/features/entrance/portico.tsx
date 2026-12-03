/**
 * Original SVG portico for the entrance hero (decorative). Eight limestone piers in front of a
 * shaded loggia, a wider central bay with the lit doorway, and three steps.
 * `xMidYMax slice` keeps the doorway centred and crops the outer piers on narrow screens.
 */
const PIER_XS = [40, 170, 300, 430, 730, 860, 990, 1120] as const;
const PIER_W = 40;

export function Portico({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 380"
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
      <rect x="0" y="0" width="1200" height="320" fill="url(#portico-shade)" />
      {/* Coffer lines on the loggia ceiling */}
      <rect x="0" y="0" width="1200" height="14" fill="#151817" />

      {/* Doorway and the light it throws onto the floor */}
      <g className="doorway-light">
        <rect x="520" y="70" width="160" height="250" fill="url(#portico-light)" />
        <ellipse cx="600" cy="322" rx="260" ry="60" fill="url(#portico-spill)" />
      </g>
      <rect x="512" y="62" width="176" height="8" fill="var(--museum-brass)" />
      <line x1="600" y1="70" x2="600" y2="320" stroke="#8a7350" strokeWidth="2" />

      {/* Piers */}
      {PIER_XS.map((x) => (
        <g key={x}>
          <rect x={x} y="0" width={PIER_W} height="320" fill="url(#portico-pier)" />
          <rect x={x - 6} y="300" width={PIER_W + 12} height="20" fill="var(--museum-stone)" />
        </g>
      ))}

      {/* Steps */}
      <rect x="0" y="320" width="1200" height="20" fill="var(--museum-limestone)" />
      <rect x="0" y="340" width="1200" height="20" fill="var(--museum-stone)" />
      <rect x="0" y="360" width="1200" height="20" fill="#cbbda5" />
      <line x1="0" y1="320" x2="1200" y2="320" stroke="var(--museum-line)" strokeWidth="1" />
    </svg>
  );
}
