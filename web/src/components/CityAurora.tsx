import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { describeAurora, parseAuroraAt } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { fetchAuroraAt } from '../lib/cache';

/**
 * Aurora for one city right now, from NOAA's OVATION nowcast (it covers roughly the next hour). Says so if the
 * Sun is up, since aurora can't be seen in daylight.
 */
export function CityAurora({ name, lat, lon, query, daylight }: { name: string; lat: number; lon: number; query: string; daylight: boolean }) {
  const q = usePolled(
    useCallback((s: AbortSignal) => fetchAuroraAt(lat, lon, s).then(parseAuroraAt), [lat, lon]),
    10 * 60_000,
    'the aurora forecast',
    `${lat},${lon}`,
  );
  const d = q.data ? describeAurora(q.data) : null;
  return (
    <section aria-labelledby="aurora-heading" className="mt-14">
      <h2 id="aurora-heading" className="text-3xl">
        {lat < 0 ? 'Southern' : 'Northern'} lights in {name}
      </h2>
      {q.error && !q.data && <p className="mt-3 text-muted">The aurora forecast is unavailable right now.</p>}
      {!d && !q.error && <p className="mt-3 text-muted">Checking the aurora forecast…</p>}
      {d && (
        <div className="mt-4">
          <p className="font-display text-2xl">{d.headline}</p>
          <p className="mt-1 max-w-prose">{d.detail}</p>
          {daylight && <p className="mt-1 max-w-prose text-muted">It’s daytime in {name} now, so any aurora would not be visible until after dark.</p>}
          <p className="mt-2 text-sm text-muted">
            NOAA’s forecast covers about the next hour. For the coming nights see the{' '}
            <Link to={`/space-weather?${query}`}>3-day aurora outlook</Link>
            {' '}or get an <Link to={`/alerts?${query}`}>aurora alert</Link>.
          </p>
        </div>
      )}
    </section>
  );
}
