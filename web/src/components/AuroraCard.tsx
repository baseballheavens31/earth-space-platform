import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { describeAurora, parseAuroraAt } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { fetchAuroraAt } from '../lib/cache';
import { formatClock, placeQuery, type Place } from '../lib/places';

/** Aurora chance at one place, from NOAA's short-term OVATION forecast. */
export function AuroraCard({ place, showChangeLink = false }: { place: Place; showChangeLink?: boolean }) {
  const q = usePolled(
    useCallback((signal: AbortSignal) => fetchAuroraAt(place.lat, place.lon, signal).then(parseAuroraAt), [place.lat, place.lon]),
    10 * 60_000,
    'the aurora forecast',
    `${place.lat},${place.lon}`,
  );
  return (
    <div className="border-l-4 border-trace-soft pl-6">
      {q.loading && <p className="text-muted">Loading the aurora forecast…</p>}
      {!q.data && q.error && !q.loading && <p className="text-warn">The aurora forecast could not be loaded ({q.error.message})</p>}
      {q.data && (
        <>
          <p className="font-display text-2xl sm:text-3xl">
            {place.name}: {describeAurora(q.data).headline.toLowerCase()}
          </p>
          <p className="mt-2 max-w-3xl text-muted">
            {describeAurora(q.data).detail} Aurora is only visible when it is dark, so this matters at night.
            {q.data.forecastTime && (
              <> Forecast for about {formatClock(new Date(q.data.forecastTime), place.tz)}, from NOAA's OVATION model.</>
            )}
          </p>
          {showChangeLink && (
            <p className="mt-2 text-sm">
              <Link to={`/place?${placeQuery(place)}`}>See everything for {place.name}</Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}
