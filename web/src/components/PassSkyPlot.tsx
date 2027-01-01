/** A small all-sky chart of one satellite pass: the horizon circle, zenith in the middle, north up, east left as seen looking up. */
interface Pt {
  altitudeDeg: number;
  azimuthDeg: number;
}

const xy = (p: Pt) => {
  const r = (Math.max(0, 90 - p.altitudeDeg) / 90) * 40;
  const a = (p.azimuthDeg * Math.PI) / 180;
  // Looking up at the sky with north at the top, east is on the left.
  return { x: 50 - r * Math.sin(a), y: 50 - r * Math.cos(a) };
};

/** `letters`: north, south, east and west in the page's language (English by default). */
export function PassSkyPlot({
  from,
  peak,
  until,
  label,
  letters = ['N', 'S', 'E', 'W'],
}: {
  from: Pt;
  peak: Pt;
  until: Pt;
  label: string;
  letters?: [string, string, string, string];
}) {
  const a = xy(from),
    p = xy(peak),
    b = xy(until);
  // Quadratic control point so the curve passes through the peak at its middle.
  const c = { x: 2 * p.x - (a.x + b.x) / 2, y: 2 * p.y - (a.y + b.y) / 2 };
  return (
    <svg viewBox="0 0 100 100" width="96" height="96" role="img" aria-label={label} className="shrink-0">
      <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeOpacity="0.35" />
      <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeOpacity="0.15" />
      <g fontSize="8" textAnchor="middle" fill="currentColor" opacity="0.7">
        <text x="50" y="8">
          {letters[0]}
        </text>
        <text x="50" y="98">
          {letters[1]}
        </text>
        <text x="5" y="53">
          {letters[2]}
        </text>
        <text x="95" y="53">
          {letters[3]}
        </text>
      </g>
      <path d={`M${a.x},${a.y} Q${c.x},${c.y} ${b.x},${b.y}`} fill="none" stroke="#d0532c" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx={a.x} cy={a.y} r="3" fill="#d0532c" />
      <circle cx={p.x} cy={p.y} r="2" fill="currentColor" />
    </svg>
  );
}
