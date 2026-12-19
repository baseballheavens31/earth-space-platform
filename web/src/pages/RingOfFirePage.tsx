import { lazy, Suspense, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseWeeklyVolcanoes } from '@esi/core';
import { onRingOfFire } from '@esi/core/ring-of-fire';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

const StormMap = lazy(() => import('../components/StormMap'));
const COLORS = { ring: '#e4572e', off: '#8a94a6', volcano: '#7c3aed' };
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

export default function RingOfFirePage() {
  usePageTitle('Ring of Fire');
  const quakes = useEarthquakeFeed('4.5', 'month', 15 * 60_000);
  const volcanoes = usePolled(
    useCallback(async (signal: AbortSignal) => parseWeeklyVolcanoes((await fetchCached('gvp-weekly', signal)).body), []),
    6 * 3_600_000,
    'this week’s volcanoes',
  );

  const stats = useMemo(() => {
    const qs = quakes.data?.events ?? [];
    const ringQ = qs.filter((e) => onRingOfFire(e.location.lat, e.location.lon));
    const big = qs.filter((e) => (e.ext.magnitude ?? 0) >= 6);
    const vs = volcanoes.data ?? [];
    const ringV = vs.filter((v) => onRingOfFire(v.lat, v.lon));
    return { qs, ringQ, big, bigRing: big.filter((e) => onRingOfFire(e.location.lat, e.location.lon)), vs, ringV };
  }, [quakes.data, volcanoes.data]);

  const ready = quakes.data && volcanoes.data;
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Ring of Fire' }]}
        title="The Ring of Fire"
        lede="The horseshoe of trenches and volcanoes around the Pacific Ocean, where most of the world’s earthquakes and eruptions happen, shown with this month’s earthquakes and this week’s erupting volcanoes."
      />

      {(quakes.loading || volcanoes.loading) && !ready && <LoadingBlock label="Loading earthquakes and volcanoes…" />}
      {quakes.error && !quakes.data && <ErrorState title="Earthquakes are unavailable" message={quakes.error.message} onRetry={quakes.refresh} />}

      {quakes.data && (
        <>
          <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Magnitude 4.5+ earthquakes in the last 30 days on the ring</dt>
              <dd className="mt-1 font-display text-3xl">
                {stats.ringQ.length} of {stats.qs.length} ({pct(stats.ringQ.length, stats.qs.length)}%)
              </dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Of those magnitude 6 or more</dt>
              <dd className="mt-1 font-display text-3xl">
                {stats.big.length ? `${stats.bigRing.length} of ${stats.big.length}` : 'None this month'}
              </dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Volcanoes active this week on the ring</dt>
              <dd className="mt-1 font-display text-3xl">
                {volcanoes.data ? `${stats.ringV.length} of ${stats.vs.length}` : '…'}
              </dd>
            </div>
          </dl>

          <section aria-labelledby="map-heading" className="mt-12">
            <h2 id="map-heading" className="text-3xl">
              This month around the Pacific
            </h2>
            <div className="mt-5">
              <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
                <StormMap
                  reports={[
                    ...stats.qs.map((e) => ({ lat: e.location.lat, lon: e.location.lon, kind: onRingOfFire(e.location.lat, e.location.lon) ? 'ring' : 'off' })),
                    ...stats.vs.map((v) => ({ lat: v.lat, lon: v.lon, kind: 'volcano' })),
                  ]}
                  colors={COLORS}
                  large={['volcano']}
                  center={[-170, 5]}
                  zoom={0.9}
                  ariaLabel={`Map of ${stats.qs.length} earthquakes of magnitude 4.5 or more in the last 30 days and ${stats.vs.length} volcanoes active this week. The figures above summarise it.`}
                />
              </Suspense>
              <ul className="mt-3 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm" aria-label="Map colours">
                {(
                  [
                    ['ring', 'Earthquake on the Ring of Fire'],
                    ['off', 'Earthquake elsewhere'],
                    ['volcano', 'Volcano active this week'],
                  ] as const
                ).map(([k, label]) => (
                  <li key={k} className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-3 w-3 rounded-full border border-border" style={{ background: COLORS[k] }} aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-3 max-w-3xl text-sm text-muted">
              “On the ring” here means within 400 km of a line traced along the plate boundaries around the Pacific, a simple rule for counting,
              not an official boundary. Earthquakes from the U.S. Geological Survey, updated every 15 minutes; volcanoes from the Smithsonian
              and USGS Weekly Volcanic Activity Report. See <Link to="/earthquakes">all recent earthquakes</Link> and{' '}
              <Link to="/volcanoes">volcanoes now</Link>.
            </p>
          </section>
        </>
      )}

      <section aria-labelledby="what-heading" className="mt-16 max-w-3xl">
        <h2 id="what-heading" className="text-3xl">
          Why the Pacific is ringed with fire
        </h2>
        <p className="mt-3">
          The floor of the Pacific is made of several tectonic plates that are slowly being pushed under the plates around them, at deep
          ocean trenches. As a plate sinks it sticks and slips, causing earthquakes, including the largest on record: Chile in 1960
          (magnitude 9.5), Alaska in 1964 (9.2), Sumatra in 2004 (9.1) and Japan in 2011 (9.1). About 100 km down, water driven out of the
          sinking plate melts the rock above it, and that magma rises to build the chains of volcanoes behind each trench, such as the
          Andes, the Cascades, Japan and Indonesia.
        </p>
        <h3 className="mt-8 font-display text-2xl">Not everything on the Pacific is on the ring</h3>
        <p className="mt-3">
          Hawaii’s volcanoes sit in the middle of the Pacific plate, fed by a hotspot deep in the mantle, not by a plate boundary. Iceland,
          Italy and the Himalayas are on other plate boundaries. And the San Andreas fault, though it runs along the Pacific rim, is a fault
          where two plates slide past each other rather than one sinking under the other, so it has earthquakes but no volcanoes.
        </p>
        <h3 className="mt-8 font-display text-2xl">Tsunamis</h3>
        <p className="mt-3">
          Large earthquakes at the trenches can lift the sea floor suddenly and start a tsunami that crosses the whole Pacific in under a day,
          which is why the Pacific has the oldest tsunami warning system. See <Link to="/tsunamis">tsunami warnings now</Link>.
        </p>
      </section>
    </div>
  );
}
