import { formatClock } from '../lib/places';

interface Track {
  time: Date;
  altitudeDeg: number;
}

const MIN = -30;
const MAX = 90;

/**
 * Height of the Sun and Moon above the horizon through one local day, on chart paper. The thick
 * line is the horizon; shaded columns are night (Sun more than 6 degrees below the horizon).
 */
/** Words on the chart; English when not given. */
export interface AltitudeChartWords {
  horizon: string;
  sun: string;
  moon: string;
  night: string;
  now: string;
}
const EN_WORDS: AltitudeChartWords = {
  horizon: 'horizon',
  sun: 'Sun',
  moon: 'Moon',
  night: 'Night (Sun more than 6° below the horizon)',
  now: 'Dotted line: now.',
};

export function AltitudeChart({
  sun,
  moon,
  tz,
  nowMs,
  words = EN_WORDS,
  clock = formatClock,
}: {
  sun: Track[];
  moon: Track[];
  tz: string | null;
  nowMs: number;
  words?: AltitudeChartWords;
  clock?: (d: Date, tz: string | null) => string;
}) {
  if (sun.length < 2) return null;
  const t0 = sun[0]!.time.getTime();
  const t1 = sun[sun.length - 1]!.time.getTime();
  const W = 1000;
  const H = 300;
  const x = (t: number) => ((t - t0) / (t1 - t0)) * W;
  const y = (a: number) => H - ((Math.min(MAX, Math.max(MIN, a)) - MIN) / (MAX - MIN)) * H;
  const path = (tr: Track[]) =>
    tr.map((p, i) => `${i ? 'L' : 'M'}${x(p.time.getTime()).toFixed(1)},${y(p.altitudeDeg).toFixed(1)}`).join('');
  const night: [number, number][] = [];
  let start: number | null = null;
  for (const p of sun) {
    const dark = p.altitudeDeg < -6;
    if (dark && start === null) start = p.time.getTime();
    if (!dark && start !== null) {
      night.push([start, p.time.getTime()]);
      start = null;
    }
  }
  if (start !== null) night.push([start, t1]);
  const ticks = [0, 6, 12, 18, 24].map((h) => t0 + h * 3_600_000);
  const nowX = nowMs >= t0 && nowMs <= t1 ? x(nowMs) : null;

  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-8 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {[90, 45, 0].map((a) => (
            <span key={a} className="absolute right-0 -translate-y-1/2" style={{ top: `${(y(a) / H) * 100}%` }}>
              {a}°
            </span>
          ))}
        </div>
        <div className="paper relative h-56 flex-1 overflow-hidden sm:h-64">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {night.map(([a, b]) => (
              <rect key={a} x={x(a)} width={x(b) - x(a)} y="0" height={H} fill="#0a1020" opacity="0.14" />
            ))}
            <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="#0a1020" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            <path d={path(moon)} fill="none" stroke="#2d3f57" strokeWidth="2.5" strokeDasharray="7 5" vectorEffect="non-scaling-stroke" />
            <path d={path(sun)} fill="none" stroke="var(--color-trace)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            {nowX !== null && (
              <line
                x1={nowX}
                x2={nowX}
                y1="0"
                y2={H}
                stroke="#0a1020"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>
          <span className="absolute left-2 text-xs font-bold text-[#0a1020]" style={{ top: `calc(${(y(0) / H) * 100}% + 2px)` }}>
            {words.horizon}
          </span>
        </div>
      </div>
      <div className="relative ml-10 mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {ticks.map((t, i) => (
          <span
            key={t}
            className={`absolute whitespace-nowrap ${i === 0 ? '' : i === ticks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: `${(x(t) / W) * 100}%` }}
          >
            {clock(new Date(t), tz)}
          </span>
        ))}
      </div>
      <figcaption className="ml-10 mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-1 w-6 bg-trace" aria-hidden="true" /> {words.sun}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-6 border-t-2 border-dashed border-muted" aria-hidden="true" /> {words.moon}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-4 bg-[#c3cfd9]" aria-hidden="true" /> {words.night}
        </span>
        {nowX !== null && <span>{words.now}</span>}
      </figcaption>
    </figure>
  );
}
