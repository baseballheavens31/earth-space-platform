import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { buoysNear, parseBuoys } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import type { Place } from '../lib/places';
import { BuoyList } from './BuoyList';

/** Conditions at the nearest ocean buoys within 250 km. Renders nothing inland. */
export function BuoysCard({ place, nowMs }: { place: Place; nowMs: number }) {
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => parseBuoys((await fetchCached('ndbc-latest-obs', signal)).body), []),
    30 * 60_000,
    'buoy observations',
  );
  if (!q.data) return null;
  const near = buoysNear(q.data, place.lat, place.lon, 250, 2);
  if (near.length === 0) return null;
  const q2 = new URLSearchParams(
    place.id !== 'custom' ? { place: place.id } : { lat: place.lat.toFixed(4), lon: place.lon.toFixed(4), name: place.name },
  );
  return (
    <section className="border-t border-border pt-5" aria-label="Out at sea">
      <h2 className="text-2xl">Out at sea</h2>
      <BuoyList buoys={near} nowMs={nowMs} />
      <p className="mt-3 text-sm">
        <Link to={`/oceans?${q2.toString()}`}>More ocean conditions near {place.name}</Link>
      </p>
    </section>
  );
}
