import { useCallback, useMemo } from 'react';
import { usePolled } from '../hooks/usePolled';
import { fetchFirms } from '../lib/cache';
import { hotspotsNear, parseFirmsCsv } from '../lib/firms';
import { compass } from '../lib/launchViewing';

const RADIUS_KM = 150;

type Place = { name: string; lat: number; lon: number; tz?: string | null };

/**
 * NASA FIRMS hotspots (VIIRS, last 24 hours) within 150 km of the place, worldwide. Renders nothing until the
 * `firms` server function has its MAP_KEY, and nothing if FIRMS cannot be reached (the rest of the page still works).
 */
export function SatelliteHotspots({ place, nowMs }: { place: Place; nowMs: number }) {
  const q = usePolled(
    useCallback((sig: AbortSignal) => fetchFirms(place.lat, place.lon, sig), [place.lat, place.lon]),
    30 * 60_000,
    'satellite hotspots',
    `${place.lat},${place.lon}`,
  );
  const result = useMemo(() => {
    if (!q.data) return null;
    const all = Object.entries(q.data.csv).flatMap(([src, csv]) => parseFirmsCsv(csv, src.includes('SNPP') ? 'Suomi NPP' : 'NOAA-20'));
    return hotspotsNear(all, place.lat, place.lon, nowMs, RADIUS_KM);
  }, [q.data, place.lat, place.lon, nowMs]);
  if (!result) return null;

  const mi = (km: number) => Math.round(km * 0.621);
  const when = (ms: number) =>
    new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined, timeZoneName: 'short' }).format(
      ms,
    );
  const ago = (ms: number) => {
    const h = Math.round((nowMs - ms) / 3_600_000);
    return h < 1 ? 'within the hour' : `${h} h ago`;
  };
  const { total, clusters } = result;

  return (
    <section aria-labelledby="hotspots-heading" className="mt-10" id="hotspots">
      <h2 id="hotspots-heading" className="text-2xl">
        Satellite hotspots near {place.name}
      </h2>
      {total === 0 ? (
        <p className="mt-2 text-lg">
          No fire hotspots were detected within {mi(RADIUS_KM)} miles ({RADIUS_KM} km) in the last 24 hours.
        </p>
      ) : (
        <>
          <p className="mt-2 text-lg">
            {total} {total === 1 ? 'hotspot' : 'hotspots'} in the last 24 hours within {mi(RADIUS_KM)} miles ({RADIUS_KM} km),{' '}
            {clusters.length === 1 ? 'in one place' : `in ${clusters.length} places`}. The nearest is {mi(clusters[0]!.distanceKm)} miles{' '}
            {compass(clusters[0]!.bearing)}.
          </p>
          <ul className="mt-3 list-none p-0">
            {clusters.slice(0, 8).map((c) => (
              <li key={`${c.lat},${c.lon}`} className="grid gap-x-4 gap-y-1 border-t border-border py-3 sm:grid-cols-[1fr_auto]">
                <span>
                  <span className="font-medium">
                    {mi(c.distanceKm)} miles {compass(c.bearing)}
                  </span>
                  <span className="text-muted">
                    {' '}
                    · {c.lat.toFixed(2)}°, {c.lon.toFixed(2)}° · {c.count} {c.count === 1 ? 'pixel' : 'pixels'}
                    {c.highConfidence ? ' · high confidence' : ''}
                  </span>
                </span>
                <span className="text-sm text-muted sm:text-right">
                  Last seen {when(c.latestMs)} ({ago(c.latestMs)}){c.maxFrp != null ? ` · up to ${Math.round(c.maxFrp)} MW` : ''}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-3 max-w-3xl text-sm text-muted">
        A hotspot is a 375-metre patch that the VIIRS instruments on the NOAA-20 and Suomi NPP satellites saw as much hotter than its
        surroundings. Most are fires, including farm and prescribed burns, but gas flares, volcanoes and some factories show up too, and
        cloud or thick smoke can hide a fire. Each satellite passes about twice a day, and detections arrive within about three hours, so a
        new fire may not be here yet. MW is fire radiative power, a rough measure of how intense it is.
      </p>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        We acknowledge the use of data and/or imagery from NASA’s{' '}
        <a href="https://firms.modaps.eosdis.nasa.gov/">Fire Information for Resource Management System (FIRMS)</a>, part of NASA’s Land,
        Atmosphere Near real-time Capability for Earth observations (LANCE).
      </p>
    </section>
  );
}
