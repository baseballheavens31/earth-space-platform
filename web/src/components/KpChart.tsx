import { gScale, type KpPoint } from '@esi/core';
import { isForecast, kpThirds } from '../lib/spaceWeather';

const STEP_MS = 3 * 3_600_000;

function dayLabel(ms: number) {
  return new Date(ms).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/**
 * Kp in 3-hour bars on chart paper. Solid bars are estimated or observed values; outlined bars
 * are SWPC's official prediction. The red line marks Kp 5, where the G1 storm level starts.
 */
export function KpChart({ points, nowMs }: { points: KpPoint[]; nowMs: number }) {
  if (points.length === 0) return null;
  const start = Date.parse(points[0]!.time);
  const end = Date.parse(points[points.length - 1]!.time) + STEP_MS;
  const span = end - start;
  const pct = (ms: number) => ((ms - start) / span) * 100;
  const days: number[] = [];
  for (let d = Math.ceil(start / 86_400_000) * 86_400_000; d < end; d += 86_400_000) days.push(d);
  const nowPct = pct(nowMs);

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative w-6 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {[0, 3, 5, 7, 9].map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (v / 9) * 100}%` }}>
              {v}
            </span>
          ))}
        </div>
        <div
          className="paper relative h-64 flex-1 overflow-hidden sm:h-72"
          role="img"
          aria-label="Bar chart of the planetary K index. A table with the same values follows."
        >
          {days.map((d) => (
            <div key={d} className="absolute inset-y-0 w-px bg-[#0a1020]/40" style={{ left: `${pct(d)}%` }} aria-hidden="true" />
          ))}
          <div className="absolute inset-x-0 h-0.5 bg-trace" style={{ top: `${100 - (5 / 9) * 100}%` }} aria-hidden="true" />
          <span
            className="absolute right-2 -translate-y-full text-xs font-bold text-trace"
            style={{ top: `${100 - (5 / 9) * 100}%` }}
            aria-hidden="true"
          >
            G1 storm level
          </span>
          {nowPct > 0 && nowPct < 100 && (
            <div className="absolute inset-y-0 border-l-2 border-dashed border-[#0a1020]" style={{ left: `${nowPct}%` }} aria-hidden="true">
              <span className="absolute left-1 top-1 text-xs font-bold text-[#0a1020]">now</span>
            </div>
          )}
          {points.map((p) => {
            const t = Date.parse(p.time);
            const storm = gScale(p.kp).level >= 1;
            const predicted = isForecast(p, nowMs);
            const colour = storm ? 'var(--color-trace)' : '#2d3f57';
            return (
              <div
                key={p.time}
                title={`${p.time.slice(0, 16).replace('T', ' ')} UTC, Kp ${kpThirds(p.kp)} (${p.kind})`}
                className="absolute bottom-0"
                style={{
                  left: `calc(${pct(t)}% + 1px)`,
                  width: `calc(${(STEP_MS / span) * 100}% - 2px)`,
                  height: `${Math.max(1.5, (p.kp / 9) * 100)}%`,
                  background: predicted ? `repeating-linear-gradient(135deg, transparent 0 4px, ${colour} 4px 5.5px)` : colour,
                  boxShadow: predicted ? `inset 0 0 0 1.5px ${colour}` : undefined,
                }}
                aria-hidden="true"
              />
            );
          })}
        </div>
      </div>
      <div className="relative ml-8 mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {days.map((d, i) =>
          pct(d) < 92 ? (
            <span
              key={d}
              className={`absolute whitespace-nowrap ${i === 0 && pct(d) < 4 ? '' : '-translate-x-1/2'}`}
              style={{ left: `${pct(d) + ((STEP_MS * 4) / span) * 100}%` }}
            >
              {dayLabel(d)}
            </span>
          ) : null,
        )}
      </div>
      <p className="ml-8 mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 bg-[#2d3f57] ring-1 ring-muted" aria-hidden="true" /> Estimated or observed
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 ring-1 ring-muted"
            style={{ background: 'repeating-linear-gradient(135deg, transparent 0 2px, #a3b2cc 2px 3px)' }}
            aria-hidden="true"
          />{' '}
          NOAA forecast
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 bg-trace" aria-hidden="true" /> Storm level (G1 or higher)
        </span>
        <span>Days are in UTC.</span>
      </p>
    </div>
  );
}
