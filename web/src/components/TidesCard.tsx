import { useCallback } from 'react';
import { ExternalLink } from 'lucide-react';
import { fetchTidePredictions, parseTideStations, tideNow, type TideExtreme } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { fetchTideStationsNear } from '../lib/cache';
import { COOPS_BASE } from '../lib/config';
import type { Place } from '../lib/places';

const fmt = (iso: string, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(
    new Date(iso),
  );
const until = (iso: string, nowMs: number) => {
  const m = Math.max(1, Math.round((Date.parse(iso) - nowMs) / 60_000));
  return m < 60 ? `in ${m} min` : `in ${Math.floor(m / 60)} h ${m % 60} min`;
};
const height = (m: number) => `${(m * 3.28084).toFixed(1)}\u00a0ft (${m.toFixed(2)}\u00a0m)`;

/**
 * High and low tides at the nearest NOAA station within 40 km. Renders nothing away from US coasts,
 * so inland places are not shown an empty card.
 */
export function TidesCard({ place, nowMs }: { place: Place; nowMs: number }) {
  const q = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        const stations = parseTideStations(await fetchTideStationsNear(place.lat, place.lon, signal));
        const station = stations[0];
        if (!station) return null;
        const tides = await fetchTidePredictions(station.id, new Date(), signal, COOPS_BASE);
        return { station, tides };
      },
      [place.lat, place.lon],
    ),
    60 * 60_000,
    'tide predictions',
    `${place.lat},${place.lon}`,
  );
  // Nothing while loading, and nothing at all when no station is near (data null without an error).
  if (q.loading || (q.data === null && !q.error)) return null;
  const tz = place.tz;

  return (
    <section className="border-t border-border pt-5" aria-label="Tides">
      <h2 className="text-2xl">Tides</h2>
      {!q.data && q.error ? (
        <p className="mt-2 text-muted">Tide predictions could not be loaded. {q.error.message}</p>
      ) : (
        q.data && <TideBody station={q.data.station} tides={q.data.tides} tz={tz} nowMs={nowMs} />
      )}
    </section>
  );
}

function TideBody({
  station,
  tides,
  tz,
  nowMs,
}: {
  station: { id: string; name: string; state: string | null; distanceKm: number };
  tides: TideExtreme[];
  tz: string | null;
  nowMs: number;
}) {
  const t = tideNow(tides, nowMs);
  const upcoming = tides.filter((e) => Date.parse(e.time) > nowMs).slice(0, 4);
  return (
    <>
      {t.next ? (
        <p className="mt-2 text-lg">
          The tide is {t.rising ? 'rising' : 'falling'}. Next {t.next.type} tide {until(t.next.time, nowMs)}, at{' '}
          {fmt(t.next.time, tz)}.
        </p>
      ) : (
        <p className="mt-2 text-muted">NOAA returned no upcoming tides for this station.</p>
      )}
      {upcoming.length > 0 && (
        <table className="mt-3 w-full text-left text-sm">
          <caption className="sr-only">Upcoming high and low tides</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 pr-3 font-medium">
                Tide
              </th>
              <th scope="col" className="py-1 pr-3 font-medium">
                Time
              </th>
              <th scope="col" className="py-1 font-medium">
                Height
              </th>
            </tr>
          </thead>
          <tbody>
            {upcoming.map((e) => (
              <tr key={e.time} className="border-t border-border">
                <td className="py-1 pr-3">{e.type === 'high' ? 'High' : 'Low'}</td>
                <td className="py-1 pr-3 tabular-nums">{fmt(e.time, tz)}</td>
                <td className="py-1 tabular-nums">{height(e.heightM)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mt-3 text-sm text-muted">
        Predicted at {station.name}
        {station.state ? `, ${station.state}` : ''} ({station.distanceKm < 1 ? 'under 1' : Math.round(station.distanceKm)} km away). Heights
        above mean lower low water. Wind and storms can change real water levels; not for navigation.
      </p>
      <p className="mt-2 text-sm">
        <a
          href={`https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id=${encodeURIComponent(station.id)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1"
        >
          Full predictions from NOAA <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </p>
    </>
  );
}
