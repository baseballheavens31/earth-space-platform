import { useCallback } from 'react';
import { ExternalLink } from 'lucide-react';
import { inNwsCoverage, parseWildfires, wildfiresNear } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { formatRelative } from '../lib/format';
import type { Place } from '../lib/places';

export const MAX_KM = 100;
const fmtAcres = (a: number) => (a >= 1000 ? `${(a / 1000).toFixed(a >= 10000 ? 0 : 1)}k acres` : `${Math.round(a)} acres`);

/** Active US wildfires within 100 km of a place (NIFC, copied hourly). US places only. */
export function WildfiresCard({ place, nowMs }: { place: Place; nowMs: number }) {
  const covered = inNwsCoverage(place.lat, place.lon);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('nifc-wildfires-current', signal);
      return { fetchedAt: c.fetchedAt, fires: parseWildfires(c.body) };
    }, []),
    30 * 60_000,
    'wildfires',
  );
  if (!covered || q.loading) return null;
  const near = q.data ? wildfiresNear(q.data.fires, place.lat, place.lon, MAX_KM) : [];

  return (
    <section className="border-t border-border pt-5" aria-label="Wildfires">
      <h2 className="text-2xl">Wildfires</h2>
      {!q.data && q.error ? (
        <p className="mt-2 text-muted">Wildfire data could not be loaded. {q.error.message}</p>
      ) : q.data && near.length === 0 ? (
        <p className="mt-2 text-lg">No active wildfires are reported within {MAX_KM} km.</p>
      ) : (
        q.data && (
          <>
            <p className="mt-2 text-lg">
              {near.length} active {near.length === 1 ? 'wildfire' : 'wildfires'} reported within {MAX_KM} km.
            </p>
            <ul className="mt-3 list-none space-y-2 p-0">
              {near.slice(0, 5).map((f) => (
                <li key={f.id}>
                  <span className="font-medium">{f.name}</span>
                  {f.state ? `, ${f.state}` : ''}
                  <span className="block text-sm text-muted">
                    {f.acres !== null ? fmtAcres(f.acres) : 'Size not yet reported'}
                    {f.containment !== null ? `, ${Math.round(f.containment)}% contained` : ''}. {Math.round(f.distanceKm)} km away.
                    {f.discovered ? ` Started ${formatRelative(f.discovered, nowMs)}.` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )
      )}
      <p className="mt-3 text-sm text-muted">
        From the National Interagency Fire Center, copied {q.data ? formatRelative(q.data.fetchedAt, nowMs) : 'hourly'}. A point marks where
        a fire started, not how far it has spread. For evacuations follow local officials and{' '}
        <a href="https://www.nifc.gov/fire-information" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
          NIFC fire information <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        .
      </p>
    </section>
  );
}
