import { lazy, Suspense, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseUsgsFeed, parseWeeklyVolcanoes, ProviderError, type EarthquakeEvent } from '@esi/core';
import { onRingOfFire } from '@esi/core/ring-of-fire';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { USGS_BASE } from '../lib/config';
import { tallyBySegment } from '../lib/ringSegments';

async function loadGreat(signal: AbortSignal): Promise<EarthquakeEvent[]> {
  const url = `${USGS_BASE}/fdsnws/event/1/query?format=geojson&starttime=1900-01-01&minmagnitude=8&orderby=magnitude&limit=400`;
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the USGS earthquake catalogue.');
  }
  if (!r.ok) throw new ProviderError('http', `The USGS catalogue responded with an error (HTTP ${r.status}).`, r.status);
  return parseUsgsFeed(await r.json(), { fetchedAt: new Date().toISOString(), sourceUrl: url }).events;
}
const year = (iso: string) => new Date(iso).getUTCFullYear();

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

  const great = usePolled(useCallback((signal: AbortSignal) => loadGreat(signal), []), 24 * 3_600_000, 'great earthquakes since 1900');

  const arcs = useMemo(() => {
    const pt = (e: EarthquakeEvent) => ({ lat: e.location.lat, lon: e.location.lon, mag: e.ext.magnitude ?? 0, e });
    const month = tallyBySegment((quakes.data?.events ?? []).map(pt));
    const vol = tallyBySegment((volcanoes.data ?? []).map((v) => ({ lat: v.lat, lon: v.lon, mag: 0 })));
    const big = tallyBySegment((great.data ?? []).filter((e) => e.ext.magnitude != null).map(pt));
    return month.map((m, i) => ({ ...m, volcanoes: vol[i]!.count, great: big[i]! }));
  }, [quakes.data, volcanoes.data, great.data]);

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

      <section aria-labelledby="arcs-heading" className="mt-16">
        <h2 id="arcs-heading" className="text-3xl">
          The ring, arc by arc
        </h2>
        <p className="mt-3 max-w-3xl">
          Going round the Pacific from southern Chile: the countries on each arc, volcanoes to know, what each arc has done this month, and its largest earthquake
          since 1900.
        </p>
        <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="Ring of Fire arcs table, scrolls sideways">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-4 font-normal">Arc</th>
                <th scope="col" className="py-2 pr-4 font-normal">Countries and territories</th>
                <th scope="col" className="py-2 pr-4 font-normal">Volcanoes to know</th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">M4.5+ quakes, 30 days</th>
                <th scope="col" className="py-2 pr-4 text-right font-normal">Volcanoes active this week</th>
                <th scope="col" className="py-2 font-normal">Largest quake since 1900</th>
              </tr>
            </thead>
            <tbody>
              {arcs.map((a) => (
                <tr key={a.segment.id} className="border-b border-border align-top">
                  <th scope="row" className="py-2.5 pr-4 font-medium">{a.segment.name}</th>
                  <td className="py-2.5 pr-4">{a.segment.countries}</td>
                  <td className="py-2.5 pr-4">{a.segment.volcanoes}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{quakes.data ? a.count : '…'}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums">{volcanoes.data ? a.volcanoes : '…'}</td>
                  <td className="py-2.5">
                    {!great.data ? (
                      great.error ? 'Unavailable' : '…'
                    ) : a.great.largest ? (
                      <Link to={`/earthquakes/${a.great.largest.e.providerEventId}`}>
                        M {a.great.largest.mag.toFixed(1)}, {year(a.great.largest.e.occurredAt)}
                        {a.great.largest.e.place ? ` (${a.great.largest.e.place})` : ''}
                      </Link>
                    ) : (
                      'None of magnitude 8 or more'
                    )}
                    {great.data && a.great.count > 1 && <span className="block text-muted">{a.great.count} of magnitude 8 or more</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          Each earthquake and volcano is put on the nearest arc of the traced line, if it is within 400 km of it. Largest quakes from the USGS catalogue of magnitude 8
          and above since 1900; the Cascadia quake of January 1700, about magnitude 9, predates instruments and is not in it.
        </p>
      </section>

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
