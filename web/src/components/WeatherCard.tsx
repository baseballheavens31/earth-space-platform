import { useCallback } from 'react';
import { ExternalLink } from 'lucide-react';
import { fetchNwsAlerts, fetchNwsForecast, type NwsAlert } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { NWS_BASE } from '../lib/config';
import type { Place } from '../lib/places';
import { StateDrought } from './StateDrought';

const SEVERITY_STYLE: Record<NwsAlert['severity'], string> = {
  Extreme: 'border-[#b3261e]',
  Severe: 'border-[#d4561b]',
  Moderate: 'border-[#d99a00]',
  Minor: 'border-[#6b7a90]',
  Unknown: 'border-[#6b7a90]',
};
const fmt = (iso: string, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(
    new Date(iso),
  );

/**
 * NWS alerts and the next three forecast periods for a US place. Renders nothing outside NWS
 * coverage, so the card never appears empty.
 */
export function WeatherCard({ place }: { place: Place }) {
  const key = `${place.lat},${place.lon}`;
  const fc = usePolled(
    useCallback((signal: AbortSignal) => fetchNwsForecast(place.lat, place.lon, signal, NWS_BASE), [place.lat, place.lon]),
    30 * 60_000,
    'the forecast',
    key,
  );
  const al = usePolled(
    useCallback((signal: AbortSignal) => fetchNwsAlerts(place.lat, place.lon, signal, NWS_BASE), [place.lat, place.lon]),
    5 * 60_000,
    'weather alerts',
    key,
  );
  if (fc.loading || (fc.data === null && !fc.error)) return null;
  const tz = place.tz;
  const alerts = al.data ?? [];

  return (
    <section className="border-t border-border pt-5 lg:col-span-2" aria-label="Weather">
      <h2 className="text-2xl">Weather</h2>
      {alerts.length > 0 && (
        <ul className="mt-3 list-none space-y-3 p-0">
          {alerts.map((a) => (
            <li key={a.id} className={`border-l-4 bg-surface px-4 py-3 ${SEVERITY_STYLE[a.severity]}`}>
              <p className="font-display text-xl">{a.event}</p>
              <p className="text-sm text-muted">
                {a.severity !== 'Unknown' ? `${a.severity} severity. ` : ''}
                {(a.ends ?? a.expires) ? `Until ${fmt((a.ends ?? a.expires)!, tz)}. ` : ''}
                {a.sender ? `Issued by ${a.sender}.` : ''}
              </p>
              {(a.description || a.instruction) && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-accent">Read the alert</summary>
                  {a.description && <p className="mt-2 whitespace-pre-line">{a.description}</p>}
                  {a.instruction && <p className="mt-2 whitespace-pre-line font-medium">{a.instruction}</p>}
                  {a.area && <p className="mt-2 text-sm text-muted">Areas: {a.area}</p>}
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
      {al.data && alerts.length === 0 && <p className="mt-2 text-muted">No weather watches, warnings or advisories here right now.</p>}
      {!al.data && al.error && <p className="mt-2 text-muted">Weather alerts could not be loaded. Check weather.gov directly.</p>}

      {fc.error && !fc.data && <p className="mt-3 text-muted">The forecast could not be loaded. {fc.error.message}</p>}
      {fc.data && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {fc.data.periods.slice(0, 3).map((p) => (
            <div key={p.start}>
              <p className="font-medium">{p.name}</p>
              <p className="font-display text-3xl">
                {p.temperature}°{p.temperatureUnit}
              </p>
              <p>{p.shortForecast}</p>
              <p className="text-sm text-muted">
                {p.precipChance !== null ? `${p.precipChance}% chance of rain or snow. ` : ''}
                Wind {p.wind}.
              </p>
            </div>
          ))}
        </div>
      )}
      {fc.data?.point.state && <StateDrought state={fc.data.point.state} />}
      <p className="mt-4 text-sm text-muted">
        From the National Weather Service{fc.data?.point.office ? ` (office ${fc.data.point.office})` : ''}. This page can lag behind
        official warnings; for warnings and safety, follow{' '}
        <a
          href={`https://forecast.weather.gov/MapClick.php?lat=${place.lat.toFixed(4)}&lon=${place.lon.toFixed(4)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1"
        >
          weather.gov <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>{' '}
        and local officials.
      </p>
    </section>
  );
}
