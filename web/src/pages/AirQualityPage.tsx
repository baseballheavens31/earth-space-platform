import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AIR_ALERT_EVENTS,
  AOD_LEGEND,
  AOD_MAX_ZOOM,
  aodTileTemplate,
  AQI_CATEGORIES,
  aqiCategory,
  fetchNwsAlertsByEvent,
  parseAirNow,
} from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchAirNow } from '../lib/cache';
import { GIBS_BASE, NWS_BASE } from '../lib/config';

const ImageryMap = lazy(() => import('../components/ImageryMap'));
const fmtDay = (d: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(new Date(`${d}T12:00:00Z`));
const fmt = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(
    new Date(iso),
  );

/** AirNow readings near the place. Renders nothing until the AirNow key is configured on the server. */
function AirNowReadings({ lat, lon, name }: { lat: number; lon: number; name: string }) {
  const q = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        const body = await fetchAirNow(lat, lon, signal);
        return body === null ? null : parseAirNow(body);
      },
      [lat, lon],
    ),
    30 * 60_000,
    'air quality readings',
    `${lat},${lon}`,
  );
  if (q.loading || (q.data === null && !q.error)) return null;
  if (!q.data && q.error) return <p className="mt-6 text-muted">Air quality readings could not be loaded. {q.error.message}</p>;
  const d = q.data!;
  if (d.readings.length === 0)
    return (
      <section aria-labelledby="aqi-heading" className="mt-10">
        <h2 id="aqi-heading" className="text-3xl">
          Air quality near {name}
        </h2>
        <p className="mt-3 text-muted">
          No AirNow monitor has reported within about 50 miles of {name} in the last hour. The{' '}
          <Link to={`/world-air-quality?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`}>worldwide air quality forecast</Link>{' '}
          covers every place.
        </p>
      </section>
    );
  const worst = d.readings[0]!;
  const cat = aqiCategory(worst.aqi);
  return (
    <section aria-labelledby="aqi-heading" className="mt-10">
      <h2 id="aqi-heading" className="text-3xl">
        Air quality near {name}
      </h2>
      <p className="mt-4 flex max-w-3xl items-start gap-4">
        <span
          className="mt-1 inline-block h-10 w-10 flex-none rounded-md border border-border"
          style={{ background: cat.color }}
          aria-hidden="true"
        />
        <span>
          <span className="block font-display text-2xl sm:text-3xl" style={{ fontWeight: 420 }}>
            AQI {worst.aqi}: {cat.name.toLowerCase()}
          </span>
          <span className="block text-muted">{cat.advice}</span>
        </span>
      </p>
      <ul className="mt-4 list-none space-y-1 p-0">
        {d.readings.map((r) => (
          <li key={r.pollutant}>
            {r.pollutant}: AQI {r.aqi} ({r.category.toLowerCase()})
          </li>
        ))}
      </ul>
      {d.forecast.length > 0 && (
        <p className="mt-3">
          Forecast:{' '}
          {d.forecast
            .slice(0, 4)
            .map(
              (f) =>
                `${fmtDay(f.date)}, ${f.pollutant.toLowerCase()} ${f.category.toLowerCase()}${f.aqi !== null ? ` (AQI ${f.aqi})` : ''}${f.actionDay ? ', action day' : ''}`,
            )
            .join('; ')}
          .
        </p>
      )}
      <p className="mt-2 text-sm text-muted">
        {worst.area}
        {worst.state ? `, ${worst.state}` : ''} reporting area, {worst.observedLocal}. Data from AirNow (U.S. EPA and partner agencies);
        readings are preliminary and may be revised.
      </p>
    </section>
  );
}

export default function AirQualityPage() {
  usePageTitle('Air quality, smoke and haze');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const alerts = usePolled(
    useCallback((s: AbortSignal) => fetchNwsAlertsByEvent(AIR_ALERT_EVENTS, s, NWS_BASE), []),
    10 * 60_000,
    'air quality alerts',
  );
  const day = new Date(nowMs - 86_400_000).toISOString().slice(0, 10);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Air quality' }]}
        title="Air quality, smoke and haze"
        lede="Air quality alerts in force across the US, where smoke, dust and haze hang over the planet, and what the Air Quality Index means for you."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />
      {mounted && <AirNowReadings lat={place.lat} lon={place.lon} name={place.name} />}

      <section aria-labelledby="alerts-heading" className="mt-12">
        <h2 id="alerts-heading" className="text-3xl">
          Alerts in force
        </h2>
        {alerts.loading && <LoadingBlock className="mt-4" label="Loading air quality alerts…" />}
        {!alerts.data && alerts.error && !alerts.loading && (
          <div className="mt-4">
            <ErrorState title="Alerts are unavailable" message={alerts.error.message} onRetry={alerts.refresh} />
          </div>
        )}
        {alerts.data && mounted && (
          <>
            {alerts.data.length === 0 ? (
              <p className="mt-4 font-display text-2xl leading-snug" style={{ fontWeight: 420 }}>
                No air quality, smoke, stagnation or ashfall alerts are in force in the US.
              </p>
            ) : (
              <ul className="mt-4 list-none space-y-3 p-0">
                {alerts.data.map((a) => (
                  <li key={a.id} className="border-l-4 border-[#ff7e00] bg-surface px-4 py-3">
                    <p className="font-display text-xl">{a.event}</p>
                    <p>{a.area}</p>
                    <p className="text-sm text-muted">
                      {a.sender}
                      {(a.ends ?? a.expires) ? `, until ${fmt((a.ends ?? a.expires)!)}` : ''}.
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-sm text-muted">
              From the National Weather Service, which issues these with state and local air agencies.
            </p>
          </>
        )}
      </section>

      {mounted && (
        <section aria-labelledby="smoke-heading" className="mt-14">
          <h2 id="smoke-heading" className="text-3xl">
            Smoke, dust and haze from space
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            How much sunlight particles in the air blocked on {fmtDay(day)}, measured by the VIIRS instrument on NOAA-20 (aerosol optical
            depth). Thick wildfire smoke and desert dust show as orange and red. It covers the whole height of the air, so it does not
            always match what you breathe at ground level. Clouds and bright snow leave gaps.
          </p>
          <div className="mt-4">
            <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
              <ImageryMap
                tiles={aodTileTemplate(day, GIBS_BASE)}
                lat={place.lat}
                lon={place.lon}
                zoom={3}
                maxZoom={AOD_MAX_ZOOM}
                ariaLabel={`Map of aerosol optical depth on ${fmtDay(day)} centred on ${place.name}, pale yellow for clear air through orange to dark red for thick smoke or dust.`}
              />
            </Suspense>
          </div>
          <div className="mt-3 max-w-xl" aria-hidden="true">
            <div
              className="h-3 rounded-sm"
              style={{ background: `linear-gradient(to right, ${AOD_LEGEND.map(([v, c]) => `${c} ${(v / 0.7) * 100}%`).join(', ')})` }}
            />
            <div className="mt-1 flex justify-between text-xs text-muted">
              <span>Clear (0)</span>
              <span>Hazy (0.35)</span>
              <span>Thick smoke or dust (0.7+)</span>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="aqi-scale-heading" className="mt-16">
        <h2 id="aqi-scale-heading" className="text-3xl">
          The Air Quality Index
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          The US AQI turns pollutant levels into one scale from 0 to 500. Above 100, air is unhealthy for at least some people. Each
          pollutant has its own index; the worst one sets the day's number.
        </p>
        <table className="mt-4 w-full max-w-3xl text-left">
          <caption className="sr-only">US Air Quality Index categories</caption>
          <thead className="text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">
                AQI
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                Category
              </th>
              <th scope="col" className="py-2 font-medium">
                What to do
              </th>
            </tr>
          </thead>
          <tbody>
            {AQI_CATEGORIES.map((c, i) => (
              <tr key={c.name} className="border-t border-border align-top">
                <td className="py-2 pr-4 tabular-nums">
                  {i === 0 ? 0 : AQI_CATEGORIES[i - 1]!.max + 1}
                  {Number.isFinite(c.max) ? `–${c.max}` : '+'}
                </td>
                <th scope="row" className="py-2 pr-4 font-normal">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="inline-block h-3 w-3 rounded-sm border border-border"
                      style={{ background: c.color }}
                      aria-hidden="true"
                    />
                    {c.name}
                  </span>
                </th>
                <td className="py-2 text-muted">{c.advice}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-muted">
          Wildfire smoke sources are on <Link to="/events">natural events</Link> and the wildfire card on{' '}
          <Link to="/place">Your place</Link>.
        </p>
      </section>
    </div>
  );
}
