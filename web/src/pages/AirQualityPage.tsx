import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AIR_ALERT_EVENTS,
  AOD_LEGEND,
  AOD_MAX_ZOOM,
  aodTileTemplate,
  AQI_CATEGORIES,
  aqiCategory,
  fetchNwsAlerts,
  inNwsCoverage,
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
import { GIBS_BASE, NWS_BASE, OPEN_METEO_AQ_BASE } from '../lib/config';
import { AIR_QUERY, cleanestWindow, parseAir, type AirNow as ModelAirData, type Pollutant } from '../lib/worldAir';
import { NwsAlertList } from '../components/NwsAlertList';

const POLLUTANT: Record<Pollutant, string> = {
  pm2_5: 'fine particles (PM2.5)',
  pm10: 'coarse particles (PM10)',
  ozone: 'ozone',
  nitrogen_dioxide: 'nitrogen dioxide',
  sulphur_dioxide: 'sulfur dioxide',
  carbon_monoxide: 'carbon monoxide',
};

/** Air quality from the CAMS forecast model (Open-Meteo): now, hour by hour and by day, for any place. */
function ModelAir({ lat, lon, name, tz, measured }: { lat: number; lon: number; name: string; tz: string | null; measured: boolean }) {
  const [air, setAir] = useState<ModelAirData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    setAir(null);
    setFailed(false);
    fetch(`${OPEN_METEO_AQ_BASE}/v1/air-quality?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&${AIR_QUERY}`, {
      signal: ctl.signal,
    })
      .then(async (r) => {
        const a = r.ok ? parseAir(await r.json()) : null;
        if (!a) throw new Error('empty');
        setAir(a);
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setFailed(true);
      });
    return () => ctl.abort();
  }, [lat, lon]);
  if (failed) return <p className="mt-6 text-muted">The air quality forecast could not be loaded. Try again later.</p>;
  if (!air) return <LoadingBlock className="mt-6" label="Loading the air quality forecast…" />;
  const cat = aqiCategory(Math.round(air.usAqi));
  const today = air.time.slice(0, 10);
  const win = cleanestWindow(air.hours, today);
  const rest = air.hours.filter((h) => h.time.startsWith(today) && h.time.slice(11, 13) < '21');
  const chart = air.hours.slice(0, 48);
  const max = Math.max(100, ...chart.map((h) => h.aqi));
  const clock = (t: string) =>
    new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(`${t}:00Z`));
  const dayName = (d: string) =>
    d === today
      ? 'Today'
      : new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
          new Date(`${d}T12:00:00Z`),
        );
  return (
    <section aria-labelledby="model-heading" className="mt-10">
      <h2 id="model-heading" className="text-3xl">
        {measured ? 'Forecast for the next days' : `Air quality near ${name}`}
      </h2>
      {!measured && (
        <p className="mt-4 flex max-w-3xl items-start gap-4" id="model-now">
          <span
            className="mt-1 inline-block h-10 w-10 flex-none rounded-md border border-border"
            style={{ background: cat.color }}
            aria-hidden="true"
          />
          <span>
            <span className="block font-display text-2xl sm:text-3xl" style={{ fontWeight: 420 }}>
              AQI about {Math.round(air.usAqi)}: {cat.name.toLowerCase()}
            </span>
            <span className="block text-muted">{cat.advice}</span>
            {air.main && <span className="mt-1 block">Mostly from {POLLUTANT[air.main]}.</span>}
          </span>
        </p>
      )}
      {rest.length > 0 && (
        <p className="mt-4 font-medium" id="model-cleanest">
          {rest.every((h) => h.aqi <= 50)
            ? 'Good all day: no need to plan around the air today.'
            : win
              ? `Best time to be outside today: ${clock(win.start)} to ${clock(win.end)} (AQI about ${Math.round(win.aqi)}).`
              : null}
        </p>
      )}
      <div
        className="mt-4 flex h-32 max-w-4xl items-end gap-px"
        role="img"
        aria-label={`Bar chart of the forecast AQI for the next ${chart.length} hours, from ${Math.round(Math.min(...chart.map((h) => h.aqi)))} to ${Math.round(Math.max(...chart.map((h) => h.aqi)))}.`}
      >
        {chart.map((h) => (
          <div
            key={h.time}
            className="flex-1 rounded-t-sm"
            style={{ height: `${(h.aqi / max) * 100}%`, background: aqiCategory(Math.round(h.aqi)).color }}
            aria-hidden="true"
          />
        ))}
      </div>
      <p className="mt-1 text-xs text-muted" aria-hidden="true">
        Next 48 hours, from {clock(chart[0]!.time)} {dayName(chart[0]!.time.slice(0, 10)).toLowerCase()}
      </p>
      <ul className="mt-4 grid max-w-3xl list-none gap-2 p-0 sm:grid-cols-2" id="model-days">
        {air.days.map((d) => (
          <li key={d.date} className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-3 rounded-full border border-border"
              style={{ background: aqiCategory(Math.round(d.maxAqi)).color }}
              aria-hidden="true"
            />
            {dayName(d.date)}: worst around AQI {Math.round(d.maxAqi)} ({aqiCategory(Math.round(d.maxAqi)).name.toLowerCase()})
          </li>
        ))}
      </ul>
      <p className="mt-3 max-w-3xl text-sm text-muted">
        A model forecast (Copernicus CAMS, via Open-Meteo) on the US AQI scale, not a monitor reading: it can miss a nearby smoke plume or a
        busy road. Times are local to the place.
      </p>
    </section>
  );
}

const ImageryMap = lazy(() => import('../components/ImageryMap'));
const fmtDay = (d: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(new Date(`${d}T12:00:00Z`));
const fmt = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(
    new Date(iso),
  );

/** AirNow readings near the place. Renders nothing until the AirNow key is configured on the server. */
function AirNowReadings({ lat, lon, name, onMeasured }: { lat: number; lon: number; name: string; onMeasured: (v: boolean) => void }) {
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
  const has = !!q.data && q.data.readings.length > 0;
  useEffect(() => onMeasured(has), [has, onMeasured]);
  if (q.loading || (q.data === null && !q.error)) return null;
  if (!q.data && q.error) return null;
  const d = q.data!;
  if (d.readings.length === 0) return null;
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
  const [measured, setMeasured] = useState(false);
  const covered = inNwsCoverage(place.lat, place.lon);
  const here = usePolled(
    useCallback(
      async (sig: AbortSignal) =>
        covered
          ? (await fetchNwsAlerts(place.lat, place.lon, sig, NWS_BASE)).filter((x) =>
              (AIR_ALERT_EVENTS as readonly string[]).includes(x.event),
            )
          : [],
      [place.lat, place.lon, covered],
    ),
    10 * 60_000,
    'air quality alerts here',
    `${place.lat},${place.lon}`,
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Air quality' }]}
        title="Air quality, smoke and haze"
        lede="The air quality at your place now and for the next days, hour by hour with the best time to be outside, alerts in force across the US, today’s smoke and haze map, and what the AQI means."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />
      {mounted && covered && here.data && here.data.length > 0 && (
        <section aria-labelledby="here-alerts" className="mt-8">
          <h2 id="here-alerts" className="text-2xl">
            Air quality alert for {place.name}
          </h2>
          <NwsAlertList alerts={here.data} error={false} tz={place.tz} />
        </section>
      )}
      {mounted && <AirNowReadings lat={place.lat} lon={place.lon} name={place.name} onMeasured={setMeasured} />}
      {mounted && <ModelAir lat={place.lat} lon={place.lon} name={place.name} tz={place.tz} measured={measured} />}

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
