import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchUsgsNearby, haversineKm, parseEonet, type EarthquakeEvent } from '@esi/core';
import { moonState, sunDay, compassPoint } from '@esi/core/sky';
import { parseGp, predictPasses } from '@esi/core/passes';
import { localSolarEclipses, lunarEclipseView, upcomingLunarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { AuroraCard } from '../components/AuroraCard';
import { TidesCard } from '../components/TidesCard';
import { RiversCard } from '../components/RiversCard';
import { BuoysCard } from '../components/BuoysCard';
import { WildfiresCard } from '../components/WildfiresCard';
import { WeatherCard } from '../components/WeatherCard';
import { MagnitudeBadge } from '../components/MagnitudeBadge';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { USGS_BASE } from '../lib/config';
import { formatClock, formatDayTime, placeQuery, startOfLocalDay } from '../lib/places';
import { formatRelative } from '../lib/format';
import { CATEGORY_STYLE } from '../lib/naturalEvents';

const QUAKE_RADIUS_KM = 500;
const EVENT_RADIUS_KM = 1000;

function Card({ title, to, linkLabel, children }: { title: string; to: string; linkLabel: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border pt-5" aria-label={title}>
      <h2 className="text-2xl">{title}</h2>
      <div className="mt-2">{children}</div>
      <p className="mt-3 text-sm">
        <Link to={to}>{linkLabel}</Link>
      </p>
    </section>
  );
}

const formatEclipseDate = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, month: 'long', day: 'numeric', year: 'numeric' }).format(d);

export default function PlacePage() {
  const { place, setPlace } = usePlace();
  usePageTitle(`${place.name}: Earth and sky`);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const tz = place.tz;
  const q = placeQuery(place);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const quakes = usePolled(
    useCallback(
      (signal: AbortSignal) =>
        fetchUsgsNearby(
          { lat: place.lat, lon: place.lon, radiusKm: QUAKE_RADIUS_KM, days: 30, minMagnitude: 2.5, limit: 200 },
          { baseUrl: USGS_BASE, signal },
        ),
      [place.lat, place.lon],
    ),
    10 * 60_000,
    'nearby earthquakes',
    `${place.lat},${place.lon}`,
  );
  const gp = usePolled(
    useCallback((signal: AbortSignal) => fetchCached('celestrak-stations', signal), []),
    30 * 60_000,
    'orbital elements',
  );
  const eonet = usePolled(
    useCallback((signal: AbortSignal) => fetchCached('eonet-open-30d', signal), []),
    30 * 60_000,
    'natural events',
  );

  const sky = useMemo(() => {
    if (!mounted) return null;
    const dayStart = startOfLocalDay(now, tz);
    const lunar =
      upcomingLunarEclipses(now, 8).find(
        (e) => e.kind !== 'penumbral' && lunarEclipseView(e, place.lat, place.lon).visibility !== 'none',
      ) ?? null;
    const solar = localSolarEclipses(now, place.lat, place.lon, 1)[0] ?? null;
    return { moon: moonState(now), sun: sunDay(place.lat, place.lon, dayStart), lunar, solar };
    // Recompute each hour, not every minute.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, place.lat, place.lon, tz, Math.floor(nowMs / 3_600_000)]);

  const nextPass = useMemo(() => {
    if (!mounted || !gp.data) return null;
    const iss = parseGp(gp.data.body).find((r) => r.NORAD_CAT_ID === 25544);
    if (!iss) return null;
    return (
      predictPasses(iss, place.lat, place.lon, new Date(Math.floor(nowMs / 3_600_000) * 3_600_000), 72).find(
        (p) => p.visible && p.visibleUntil!.time.getTime() > nowMs,
      ) ?? null
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, gp.data, place.lat, place.lon, Math.floor(nowMs / 3_600_000)]);

  const nearQuakes: EarthquakeEvent[] = useMemo(
    () => [...(quakes.data?.events ?? [])].sort((a, b) => (b.ext.magnitude ?? -9) - (a.ext.magnitude ?? -9)).slice(0, 5),
    [quakes.data],
  );
  const nearEvents = useMemo(() => {
    if (!eonet.data) return [];
    try {
      return parseEonet(eonet.data.body)
        .events.map((e) => ({ e, km: haversineKm(place.lat, place.lon, e.latest.lat, e.latest.lon) }))
        .filter((x) => x.km <= EVENT_RADIUS_KM)
        .sort((a, b) => a.km - b.km);
    } catch {
      return [];
    }
  }, [eonet.data, place.lat, place.lon]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Your place' }]}
        title={`${place.name}, now`}
        lede="Everything this site knows for one place: aurora chances, tonight's sky, the next visible space station pass, and earthquakes and natural events nearby."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-10">
        <AuroraCard place={place} />
      </div>

      <div className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-2">
        {mounted && <WeatherCard place={place} />}

        <Card title="Tonight's sky" to={`/sky-tonight?${q}`} linkLabel="Moon, Sun and planets in detail">
          {!sky ? (
            <p className="text-muted">Calculating…</p>
          ) : (
            <p className="text-lg">
              {sky.moon.phaseName}, {Math.round(sky.moon.illuminatedFraction * 100)}% lit.{' '}
              {sky.sun.regime === 'normal' ? (
                <>
                  Sunset {formatClock(sky.sun.sunset, tz)}, fully dark from {formatClock(sky.sun.astronomicalDusk, tz)}, sunrise{' '}
                  {formatClock(sky.sun.sunrise, tz)}.
                </>
              ) : sky.sun.regime === 'polar-night' ? (
                <>Polar night: the Sun does not rise today.</>
              ) : (
                <>Midnight sun: the Sun does not set today.</>
              )}
            </p>
          )}
          {sky && (sky.lunar || sky.solar) && (
            <p className="mt-2 text-muted">
              {sky.lunar && (
                <>
                  Next lunar eclipse you can see here: {sky.lunar.kind}, {formatEclipseDate(sky.lunar.peak, tz)}.{' '}
                </>
              )}
              {sky.solar && (
                <>
                  Next solar eclipse:{' '}
                  {sky.solar.kind === 'partial' ? `partial (${Math.round(sky.solar.obscuration * 100)}% covered)` : sky.solar.kind},{' '}
                  {formatEclipseDate(sky.solar.peak.time, tz)}.
                </>
              )}
            </p>
          )}
        </Card>

        {mounted && <TidesCard place={place} nowMs={nowMs} />}
        {mounted && <BuoysCard place={place} nowMs={nowMs} />}
        {mounted && <RiversCard place={place} nowMs={nowMs} />}
        {mounted && <WildfiresCard place={place} nowMs={nowMs} />}

        <Card title="Next space station pass" to={`/iss-tracker?${q}`} linkLabel="All passes for both stations">
          {!gp.data ? (
            <p className="text-muted">{gp.error ? 'Orbital elements could not be loaded.' : 'Loading…'}</p>
          ) : nextPass ? (
            <p className="text-lg">
              The ISS is visible {formatDayTime(nextPass.visibleFrom!.time, tz)}, appearing in the{' '}
              {compassPoint(nextPass.visibleFrom!.azimuthDeg)} and climbing to {Math.round(nextPass.visiblePeak!.altitudeDeg)}° in the{' '}
              {compassPoint(nextPass.visiblePeak!.azimuthDeg)}.
            </p>
          ) : (
            <p className="text-lg">No visible ISS passes here in the next three days.</p>
          )}
        </Card>

        <Card
          title={`Earthquakes within ${QUAKE_RADIUS_KM} km`}
          to={`/earthquakes?period=month&mag=2.5`}
          linkLabel="Open the earthquake monitor"
        >
          {quakes.loading && <p className="text-muted">Loading…</p>}
          {!quakes.data && quakes.error && !quakes.loading && (
            <p className="text-warn">Nearby earthquakes could not be loaded ({quakes.error.message})</p>
          )}
          {quakes.data &&
            (quakes.data.events.length === 0 ? (
              <p className="text-lg">None of magnitude 2.5 or more in the past 30 days.</p>
            ) : (
              <>
                <p className="text-lg">
                  {quakes.data.events.length} of magnitude 2.5 or more in the past 30 days
                  {quakes.data.events.length >= 200 ? ' (showing the first 200)' : ''}. The largest:
                </p>
                <ul className="mt-2">
                  {nearQuakes.map((e) => (
                    <li key={e.id} className="flex items-center gap-3 py-1.5">
                      <MagnitudeBadge magnitude={e.ext.magnitude} />
                      <span>
                        <Link to={`/earthquakes/${e.providerEventId}`}>{e.place ?? e.title}</Link>{' '}
                        <span className="text-sm text-muted">{formatRelative(e.occurredAt, nowMs)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ))}
        </Card>

        <Card
          title={`Natural events within ${EVENT_RADIUS_KM.toLocaleString('en-US')} km`}
          to="/events"
          linkLabel="All natural events worldwide"
        >
          {!eonet.data ? (
            <p className="text-muted">{eonet.error ? 'Natural events could not be loaded.' : 'Loading…'}</p>
          ) : nearEvents.length === 0 ? (
            <p className="text-lg">
              No open wildfires, volcanoes, storms or ice events tracked by NASA within {EVENT_RADIUS_KM.toLocaleString('en-US')} km.
            </p>
          ) : (
            <ul>
              {nearEvents.slice(0, 6).map(({ e, km }) => (
                <li key={e.id} className="py-1.5">
                  <span
                    className="mr-2 inline-block h-3 w-3 rounded-full"
                    style={{ background: CATEGORY_STYLE[e.category].color }}
                    aria-hidden="true"
                  />
                  {e.title}{' '}
                  <span className="text-sm text-muted">
                    ({CATEGORY_STYLE[e.category].label.toLowerCase()}, about {Math.round(km / 10) * 10} km away)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Sources: NOAA SWPC (aurora), U.S. Geological Survey (earthquakes), CelesTrak (orbits), NASA EONET (natural events); the sky is
        calculated on this page. Your location is used in your browser for the sky and station calculations, and is sent to USGS (nearby
        earthquakes) and to our data service (aurora chance) only to make those lookups. This site does not store it. This page is not a
        warning service: follow your local authorities.
      </p>
    </div>
  );
}
