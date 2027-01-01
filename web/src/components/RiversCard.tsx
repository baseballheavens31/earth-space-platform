import { useCallback } from 'react';
import { ExternalLink } from 'lucide-react';
import { fetchGaugesNear, floodRank, inNwsCoverage, type FloodCategory } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { NWPS_BASE } from '../lib/config';
import { formatRelative } from '../lib/format';
import type { Place } from '../lib/places';

const LABEL: Record<FloodCategory, string> = {
  major: 'Major flooding',
  moderate: 'Moderate flooding',
  minor: 'Minor flooding',
  action: 'Near flood stage',
  no_flooding: 'Below flood stage',
  not_defined: 'No flood stage set',
  unknown: 'Unknown',
};
const SWATCH: Record<FloodCategory, string> = {
  major: '#a3249d',
  moderate: '#c8241b',
  minor: '#e8710a',
  action: '#e8b400',
  no_flooding: '#2e8540',
  not_defined: '#8a96a8',
  unknown: '#8a96a8',
};
export const MAX_KM = 30;

/** River gauges near a US place with NWS flood categories. Renders nothing where there are none. */
export function RiversCard({ place, nowMs }: { place: Place; nowMs: number }) {
  const covered = inNwsCoverage(place.lat, place.lon);
  const q = usePolled(
    useCallback(
      (signal: AbortSignal) => (covered ? fetchGaugesNear(place.lat, place.lon, signal, NWPS_BASE) : Promise.resolve([])),
      [covered, place.lat, place.lon],
    ),
    15 * 60_000,
    'river gauges',
    `${place.lat},${place.lon}`,
  );
  if (!covered || q.loading) return null;
  const near = (q.data ?? []).filter((g) => g.distanceKm <= MAX_KM);
  if (q.data && near.length === 0) return null;
  const flooding = near.filter((g) => floodRank(g.observed?.category) >= 2);
  const atAction = near.filter((g) => floodRank(g.observed?.category) === 1);
  const forecastFlood = near.filter((g) => floodRank(g.forecast?.category) >= 2 && floodRank(g.observed?.category) < 2);
  const shown = [...near]
    .sort((a, b) => floodRank(b.observed?.category) - floodRank(a.observed?.category) || a.distanceKm - b.distanceKm)
    .slice(0, 5);

  return (
    <section className="border-t border-border pt-5" aria-label="Rivers">
      <h2 className="text-2xl">Rivers and streams</h2>
      {!q.data && q.error ? (
        <p className="mt-2 text-muted">River gauges could not be loaded. {q.error.message}</p>
      ) : (
        <>
          <p className="mt-2 text-lg">
            {flooding.length > 0
              ? `${flooding.length} of ${near.length} gauges within ${MAX_KM} km ${flooding.length === 1 ? 'is' : 'are'} in flood.`
              : atAction.length > 0
                ? `No flooding within ${MAX_KM} km, but ${atAction.length} ${atAction.length === 1 ? 'gauge is' : 'gauges are'} near flood stage.`
                : `No river gauges within ${MAX_KM} km are flooding.`}
            {forecastFlood.length > 0 && ` Flooding is forecast at ${forecastFlood.map((g) => g.name).join(', ')}.`}
          </p>
          <ul className="mt-3 list-none space-y-2 p-0">
            {shown.map((g) => (
              <li key={g.id} className="flex items-start gap-3">
                <span
                  className="mt-1.5 inline-block h-3 w-3 shrink-0 rounded-sm ring-1 ring-black/20"
                  style={{ background: SWATCH[g.observed!.category] }}
                  aria-hidden="true"
                />
                <span>
                  <a href={`https://water.noaa.gov/gauges/${g.id.toLowerCase()}`} target="_blank" rel="noreferrer">
                    {g.name}
                  </a>
                  <span className="sr-only"> (opens in a new tab)</span>
                  <span className="block text-sm text-muted">
                    {LABEL[g.observed!.category]}: {g.observed!.value.toFixed(1)} {g.observed!.unit},{' '}
                    {formatRelative(g.observed!.time, nowMs)}. {Math.round(g.distanceKm)} km away.
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            Flood categories are set by the National Weather Service for each gauge. Readings are provisional; for flood warnings follow{' '}
            <a href="https://water.noaa.gov/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
              water.noaa.gov <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>{' '}
            and local officials.
          </p>
        </>
      )}
    </section>
  );
}
