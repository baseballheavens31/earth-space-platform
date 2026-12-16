import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { EarthquakeEvent } from '@esi/core';
import { formatMag, formatRelative } from '../lib/format';

interface Props {
  events: EarthquakeEvent[];
  nowMs: number;
  /** Length of the strip in hours (1, 24, 168 or 720 match the USGS feed windows). */
  windowHours?: number;
  /** Magnitude drawn at the minimum height. Use the feed's floor so the scale fits the data shown. */
  floorMag?: number;
  className?: string;
  /** Most bursts that become keyboard links. Pass 0 when a list of the same events is on the page. */
  maxLinks?: number;
}


function tickLabel(hoursAgo: number, windowHours: number): string {
  if (hoursAgo === 0) return 'now';
  if (windowHours <= 1) return `${Math.round(hoursAgo * 60)} min ago`;
  if (windowHours <= 48) return `${Math.round(hoursAgo)} h ago`;
  return `${Math.round(hoursAgo / 24)} d ago`;
}

/**
 * A strip of seismograph chart paper. Time runs left to right (oldest to now); each burst is one
 * earthquake from the feed, placed at its real time, with height showing magnitude. Nothing here
 * is simulated: no events means a flat line.
 */
export function Seismogram({ events, nowMs, windowHours = 24, floorMag = 4.5, className = '', maxLinks = 60 }: Props) {
  const navigate = useNavigate();
  const [active, setActive] = useState<EarthquakeEvent | null>(null);
  const startMs = nowMs - windowHours * 3_600_000;
  const span = 8 - floorMag;

  const bursts = useMemo(
    () =>
      events
        .filter((e) => e.ext.magnitude !== null)
        .map((e) => {
          const t = Date.parse(e.occurredAt);
          const x = Math.min(100, Math.max(0, ((t - startMs) / (nowMs - startMs)) * 100));
          const mag = e.ext.magnitude as number;
          const h = Math.min(100, Math.max(8, 8 + ((mag - floorMag) / span) * 92));
          return { e, x, h, mag };
        })
        // Small first so the big ones paint on top.
        .sort((a, b) => a.mag - b.mag),
    [events, nowMs, startMs, floorMag, span],
  );

  const focusable = bursts.length > 0 && bursts.length <= maxLinks;
  const labelFloor = bursts.length > 40 ? 6 : 5.5;
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => ({ left: (1 - f) * 100, label: tickLabel(f * windowHours, windowHours) }));

  return (
    <figure className={`m-0 ${className}`}>
      <div
        className="paper relative h-48 overflow-hidden sm:h-60"
        role="group"
        aria-label={
          focusable
            ? 'Earthquakes in time order. Each item links to one earthquake.'
            : `Timeline of ${bursts.length} earthquakes. Use the list below to open one.`
        }
      >
        <div className="paper-baseline" aria-hidden="true" />
        {bursts.map(({ e, x, h, mag }, i) => {
          const common = {
            className: 'burst',
            style: { left: `${x}%`, height: `${h}%`, animationDelay: `${Math.min(i, 30) * 35}ms` },
            'data-big': mag >= 6 ? 'true' : undefined,
            'data-edge': x > 94 ? 'end' : x < 6 ? 'start' : undefined,
            onMouseEnter: () => setActive(e),
            onMouseLeave: () => setActive(null),
          } as const;
          const label = mag >= labelFloor ? `M${formatMag(mag)}` : '';
          if (!focusable) {
            return (
              <span
                key={e.id}
                {...common}
                aria-hidden="true"
                onClick={() => navigate(`/earthquakes/${e.providerEventId}`)}
              >
                <span className="burst-label">{label}</span>
              </span>
            );
          }
          return (
            <a
              key={e.id}
              {...common}
              href={`/earthquakes/${e.providerEventId}`}
              onClick={(ev) => {
                ev.preventDefault();
                navigate(`/earthquakes/${e.providerEventId}`);
              }}
              onFocus={() => setActive(e)}
              onBlur={() => setActive(null)}
              aria-label={`M${formatMag(mag)}, ${e.place ?? 'unnamed location'}, ${formatRelative(e.occurredAt, nowMs)}`}
            >
              <span className="burst-label" aria-hidden="true">
                {label}
              </span>
            </a>
          );
        })}
        {bursts.length === 0 && (
          <p className="absolute inset-x-0 top-1/2 mt-4 text-center text-sm text-[#3b4a5c]">
            A flat line: nothing at this size in this window.
          </p>
        )}
      </div>

      <div className="relative mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {ticks.map((t, i) => (
          <span
            key={t.label}
            className={`absolute whitespace-nowrap ${i === 0 ? '' : i === ticks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: `${t.left}%` }}
          >
            {t.label}
          </span>
        ))}
      </div>

      <figcaption className="mt-3 min-h-[3rem] text-sm text-muted">
        {active ? (
          <span className="text-text">
            <strong className="font-semibold">M{formatMag(active.ext.magnitude)}</strong> {active.place ?? 'Unnamed location'},{' '}
            {formatRelative(active.occurredAt, nowMs)}. Select it to read what it means.
          </span>
        ) : (
          <>Each burst is one earthquake, placed at the time it happened. Taller means larger. Select a burst for details.</>
        )}
      </figcaption>
    </figure>
  );
}
