import type { SolarWindPoint } from '@esi/core';

interface Props {
  points: SolarWindPoint[];
  value: (p: SolarWindPoint) => number | null;
  min: number;
  max: number;
  unit: string;
  label: string;
}

/** One line on chart paper. Gaps in the data stay gaps: the line is broken, never bridged. */
export function SolarWindChart({ points, value, min, max, unit, label }: Props) {
  if (points.length < 2) return null;
  const t0 = Date.parse(points[0]!.time);
  const t1 = Date.parse(points[points.length - 1]!.time);
  const span = Math.max(1, t1 - t0);
  const W = 1000;
  const H = 200;
  const segs: string[] = [];
  let cur = '';
  let prevT = -Infinity;
  for (const p of points) {
    const v = value(p);
    const t = Date.parse(p.time);
    if (v === null || t - prevT > 5 * 60_000) {
      if (cur) segs.push(cur);
      cur = '';
    }
    prevT = t;
    if (v === null) continue;
    const x = ((t - t0) / span) * W;
    const y = H - ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * H;
    cur += `${cur ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  if (cur) segs.push(cur);
  const mid = (min + max) / 2;

  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-10 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {[max, mid, min].map((v, i) => (
            <span
              key={v}
              className={`absolute right-0 ${i === 0 ? '' : i === 2 ? '-translate-y-full' : '-translate-y-1/2'}`}
              style={{ top: `${(i / 2) * 100}%` }}
            >
              {v}
            </span>
          ))}
        </div>
        <div
          className="paper relative h-36 flex-1 overflow-hidden"
          role="img"
          aria-label={`${label} over the period shown, in ${unit}. A summary follows.`}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {segs.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="var(--color-trace)" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </div>
      </div>
      <figcaption className="ml-12 mt-2 flex justify-between text-xs text-muted">
        <span>{Math.round(span / 3_600_000)} h earlier</span>
        <span>
          {label} ({unit})
        </span>
        <span>latest</span>
      </figcaption>
    </figure>
  );
}
