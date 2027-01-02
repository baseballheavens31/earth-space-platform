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
import { MAX_KM as RIVER_KM, RiversCard } from '../components/RiversCard';
import { BuoysCard } from '../components/BuoysCard';
import { MAX_KM as FIRE_KM, WildfiresCard } from '../components/WildfiresCard';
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
import { isPrerender } from '../lib/prerender';
import { quakeHref } from '../lib/quakeSlug';

const QUAKE_RADIUS_KM = 500;
const EVENT_RADIUS_KM = 1000;
const km = (n: number) => `${n.toLocaleString('en-US')} km`;
/** What each part of the page is, where it comes from and how far from the place it looks. */
const PARTS: { part: string; source: string; reach: string }[] = [
  { part: 'Aurora chance', source: 'NOAA Space Weather Prediction Center, OVATION model', reach: 'Your spot, about 30 to 90 minutes ahead' },
  { part: 'Weather and warnings', source: 'National Weather Service', reach: 'Your spot; US and territories only' },
  { part: 'Tonight’s sky', source: 'Calculated on this page', reach: 'Your spot: Moon phase, sunset, full darkness, sunrise, and the next eclipses visible here' },
  { part: 'Tides', source: 'NOAA tide predictions', reach: `Nearest tide station within ${km(40)}; US coasts` },
  { part: 'Out at sea', source: 'NOAA National Data Buoy Center', reach: `Nearest buoys within ${km(250)}` },
  { part: 'Rivers and streams', source: 'NWS river gauges and flood stages', reach: `Gauges within ${km(RIVER_KM)}; US` },
  { part: 'Wildfires', source: 'National Interagency Fire Center', reach: `Active fires within ${km(FIRE_KM)}; US` },
  { part: 'Space station pass', source: 'CelesTrak orbits, pass worked out on this page', reach: 'Next visible ISS pass in the coming 3 days' },
  { part: 'Earthquakes', source: 'U.S. Geological Survey', reach: `Magnitude 2.5 and up within ${km(QUAKE_RADIUS_KM)}, past 30 days` },
  { part: 'Natural events', source: 'NASA EONET', reach: `Open wildfires, eruptions, storms and icebergs within ${km(EVENT_RADIUS_KM)}` },
];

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

  // Tonight's sky is astronomy, so it is in the prerendered HTML too (New York, build day: lib/prerender.ts).
  const skyReady = mounted || isPrerender();
  const sky = useMemo(() => {
    if (!skyReady) return null;
    const dayStart = startOfLocalDay(now, tz);
    const lunar =
      upcomingLunarEclipses(now, 8).find(
        (e) => e.kind !== 'penumbral' && lunarEclipseView(e, place.lat, place.lon).visibility !== 'none',
      ) ?? null;
    const solar = localSolarEclipses(now, place.lat, place.lon, 1)[0] ?? null;
    return { moon: moonState(now), sun: sunDay(place.lat, place.lon, dayStart), lunar, solar };
    // Recompute each hour, not every minute.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skyReady, place.lat, place.lon, tz, Math.floor(nowMs / 3_600_000)]);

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
                        <Link to={quakeHref(e)}>{e.place ?? e.title}</Link>{' '}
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

      <section aria-labelledby="parts-heading" className="mt-14">
        <h2 id="parts-heading" className="text-3xl">
          What this page covers, and how far it looks
        </h2>
        <p className="mt-3 max-w-3xl">
          Each part appears only where it applies: an inland place has no tides or buoys, and outside the US there are no National Weather
          Service, river or wildfire cards. Choose any place above, by name or with your location; the address keeps the place, so a saved or
          shared link opens the same place. Saved more than one place? <Link to="/my-places">My places</Link> shows them all side by side.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-labelledby="parts-heading" tabIndex={0}>
          <table className="w-full min-w-[40rem] max-w-4xl text-left text-sm" id="place-parts">
            <caption className="sr-only">Parts of this page, their sources and how far from the place each looks</caption>
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-1 pr-3 font-medium">
                  Part
                </th>
                <th scope="col" className="py-1 pr-3 font-medium">
                  Source
                </th>
                <th scope="col" className="py-1 font-medium">
                  Looks at
                </th>
              </tr>
            </thead>
            <tbody>
              {PARTS.map((p) => (
                <tr key={p.part} className="border-t border-border align-top">
                  <th scope="row" className="py-1.5 pr-3 text-left font-medium">
                    {p.part}
                  </th>
                  <td className="py-1.5 pr-3">{p.source}</td>
                  <td className="py-1.5">{p.reach}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-3xl">
          Why these distances: magnitude 2.5 is about the smallest earthquake people commonly feel, and a strong one can be felt several
          hundred kilometres away, so {km(QUAKE_RADIUS_KM)} catches what might have shaken you. Tide times and heights change over short
          distances along a coast, so a station farther than {km(40)} away would mislead, and a river gauge only speaks for its own stretch of
          river. Storms move hundreds of kilometres a day, and wildfire smoke and volcanic ash drift farther, which is why natural events are searched out to {km(EVENT_RADIUS_KM)}.
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Sources: NOAA SWPC (aurora), U.S. Geological Survey (earthquakes), CelesTrak (orbits), NASA EONET (natural events); the sky is
        calculated on this page. Your location is used in your browser for the sky and station calculations, and is sent to USGS (nearby
        earthquakes) and to our data service (aurora chance) only to make those lookups. This site does not store it. This page is not a
        warning service: follow your local authorities.
      </p>
    </div>
  );
}
