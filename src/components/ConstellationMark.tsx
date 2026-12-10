/** The positions of the stars on the arc of the mark. The first point is the lead star. */
const POINTS: readonly (readonly [number, number])[] = [
  [16.4, 7.4],
  [9.8, 5.6],
  [6.0, 9.9],
  [6.6, 15.4],
  [11.6, 18.6],
];

/** A four-point star with concave sides at the position `x`, `y` and the radius `r`. */
function star(x: number, y: number, r: number): string {
  return `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;
}

export interface ConstellationMarkProps {
  /** The width and the height in pixels. The default is 28. */
  size?: number;
}

/**
 * The product mark of the platform (plan 009 decision ID1): a tile in the primary color with a
 * "C" of four white stars on an arc and a four-point lead star. The tile color is
 * `--constellation-mark`. The SVG is decorative (`aria-hidden`), so the app name gives the name.
 */
export function ConstellationMark({ size = 28 }: ConstellationMarkProps) {
  const arc = POINTS.map((point) => point.join(',')).join(' ');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      style={{ color: 'var(--constellation-mark)', flexShrink: 0, display: 'block' }}
    >
      <rect x="0" y="0" width="24" height="24" rx="6" fill="currentColor" />
      <polyline
        points={arc}
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity="0.6"
      />
      {POINTS.slice(1).map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r={index === 3 ? 1.9 : 1.7} fill="#ffffff" />
      ))}
      <path d={star(16.4, 7.4, 4.4)} fill="#ffffff" />
    </svg>
  );
}
