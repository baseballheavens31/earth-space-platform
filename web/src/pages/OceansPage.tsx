import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buoysNear, cToF, parseBuoys, SST_LEGEND, SST_MAX_ZOOM, sstTileTemplate } from '@esi/core';
import { BuoyList } from '../components/BuoyList';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { GIBS_BASE } from '../lib/config';

const ImageryMap = lazy(() => import('../components/ImageryMap'));
const fmtDay = (d: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(new Date(`${d}T12:00:00Z`));

export default function OceansPage() {
  usePageTitle('Ocean conditions: waves, wind and water temperature');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('ndbc-latest-obs', signal);
      return { fetchedAt: c.fetchedAt, buoys: parseBuoys(c.body) };
    }, []),
    30 * 60_000,
    'buoy observations',
  );
  const near = useMemo(() => (q.data ? buoysNear(q.data.buoys, place.lat, place.lon, 500, 6) : []), [q.data, place.lat, place.lon]);
  const biggest = useMemo(
    () =>
      q.data
        ? q.data.buoys
            .filter((b) => b.waveM !== null)
            .sort((a, b) => b.waveM! - a.waveM!)
            .slice(0, 6)
        : [],
    [q.data],
  );
  const sstDay = new Date(nowMs - 2 * 86_400_000).toISOString().slice(0, 10);
  const withWaves = q.data?.buoys.filter((b) => b.waveM !== null).length ?? 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Oceans' }]}
        title="Ocean conditions"
        lede="Waves, wind and water temperature measured in the last few hours by buoys and coastal stations, nearest to your place first."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && <LoadingBlock className="mt-8" label="Loading buoy observations…" />}
      {!q.data && q.error && !q.loading && (
        <div className="mt-8">
          <ErrorState title="Buoy observations are unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}
      {q.data && mounted && (
        <>
          <div className="mt-6">
            <DataFreshness
              fetchedAt={q.data.fetchedAt}
              generatedAt={null}
              sourceName="NOAA National Data Buoy Center (copied every 30 minutes)"
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>
          <section aria-labelledby="near-heading" className="mt-10">
            <h2 id="near-heading" className="text-3xl">
              Nearest to {place.name}
            </h2>
            {near.length === 0 ? (
              <p className="mt-3 max-w-3xl text-muted">
                No buoy or coastal station has reported within 500 km (310 miles) of {place.name} in the last 6 hours. Stations are mostly
                in US and partner waters; pick a coastal city to see readings.
              </p>
            ) : (
              <BuoyList buoys={near} nowMs={nowMs} />
            )}
          </section>

          <section aria-labelledby="waves-heading" className="mt-14">
            <h2 id="waves-heading" className="text-3xl">
              Biggest waves reported right now
            </h2>
            <p className="mt-2 text-muted">
              Out of {withWaves} stations measuring waves in the last 6 hours, of {q.data.buoys.length} reporting.
            </p>
            <BuoyList buoys={biggest} nowMs={nowMs} />
          </section>
        </>
      )}

      {mounted && (
        <section aria-labelledby="sst-heading" className="mt-16">
          <h2 id="sst-heading" className="text-3xl">
            Sea surface temperature
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            NASA's daily analysis for {fmtDay(sstDay)}, combining several satellites with buoy and ship readings at about 1 km detail. Warm
            water fuels hurricanes; cold upwelling along coasts brings nutrients and fog.
          </p>
          <div className="mt-4">
            <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
              <ImageryMap
                tiles={sstTileTemplate(sstDay, GIBS_BASE)}
                lat={place.lat}
                lon={place.lon}
                zoom={3}
                maxZoom={SST_MAX_ZOOM}
                ariaLabel={`Map of sea surface temperature on ${fmtDay(sstDay)} centred on ${place.name}, coloured from deep purple below 3°C through blue, green and yellow to dark red above 30°C. Buoy readings above give exact values.`}
              />
            </Suspense>
          </div>
          <div className="mt-3 max-w-xl" aria-hidden="true">
            <div
              className="h-3 rounded-sm"
              style={{ background: `linear-gradient(to right, ${SST_LEGEND.map(([t, c]) => `${c} ${(t / 32) * 100}%`).join(', ')})` }}
            />
            <div className="mt-1 flex justify-between text-xs text-muted tabular-nums">
              {[0, 8, 16, 24, 32].map((t) => (
                <span key={t}>
                  {t}°C / {Math.round(cToF(t))}°F
                </span>
              ))}
            </div>
          </div>
          <p className="mt-2 text-sm text-muted">Land and missing data show as dark; water under sea ice shows as the coldest colour.</p>
        </section>
      )}

      <section aria-labelledby="read-heading" className="mt-16">
        <h2 id="read-heading" className="text-3xl">
          How to read this
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Wave height</dt>
            <dd className="mt-1 text-muted">
              Buoys report significant wave height: the average of the highest third of waves over 20 minutes. Single waves can be nearly
              twice as high.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Wave period</dt>
            <dd className="mt-1 text-muted">
              Seconds between wave crests. Long periods (12 s or more) mean swell from distant storms, which carries more energy and breaks
              harder at the shore than short, choppy wind waves.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Wind direction</dt>
            <dd className="mt-1 text-muted">Given as where the wind blows from, as in weather forecasts.</dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Not for navigation</dt>
            <dd className="mt-1 text-muted">
              Readings are a snapshot from one point. Before going out on the water, check the marine forecast and warnings for your area.
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="more-heading" className="mt-16">
        <h2 id="more-heading" className="text-3xl">
          More about the ocean
        </h2>
        <ul className="mt-4 list-none space-y-2 p-0">
          <li>
            <Link to={`/place?${place.id !== 'custom' ? `place=${place.id}` : `lat=${place.lat}&lon=${place.lon}`}`}>
              High and low tides
            </Link>{' '}
            on Your place
          </li>
          <li>
            <Link to="/hurricanes">Hurricanes and tropical storms</Link> being tracked now
          </li>
          <li>
            <Link to="/climate">Sea ice</Link> and global temperature over the years
          </li>
        </ul>
      </section>
    </div>
  );
}
