import { lazy, Suspense, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import type { ShapeFeature } from '../components/ShapesMap';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { fireballsPerYear, parseFireballs, tnt, type Fireball } from '../lib/serverCopies';

const ShapesMap = lazy(() => import('../components/ShapesMap'));
const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const where = (f: Fireball) => (f.lat === null || f.lon === null ? 'location not given' : `${Math.abs(f.lat).toFixed(1)}° ${f.lat >= 0 ? 'N' : 'S'}, ${Math.abs(f.lon).toFixed(1)}° ${f.lon >= 0 ? 'E' : 'W'}`);

function dot(lat: number, lon: number, kt: number): [number, number][] {
  const r = 1.2 + Math.min(6, Math.log10(1 + kt * 10) * 2);
  return Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [lon + (r / Math.cos((lat * Math.PI) / 180)) * Math.sin(a), lat + r * Math.cos(a)] as [number, number]; });
}

export default function FireballsPage() {
  usePageTitle('Fireballs: big meteors seen by US government sensors');
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('cneos-fireballs', s), []), 6 * 3_600_000, 'fireball data');
  const list = useMemo(() => (q.data ? parseFireballs(q.data.body) : []), [q.data]);
  const biggest = useMemo(() => [...list].sort((a, b) => b.impactKt - a.impactKt).slice(0, 5), [list]);
  const perYear = useMemo(() => fireballsPerYear(list), [list]);
  const areas = useMemo<ShapeFeature[]>(() => list.filter((f) => f.lat !== null && f.lon !== null).map((f) => ({ type: 'Feature', properties: { fill: f.impactKt >= 1 ? '#c0271a' : '#e07b28' }, geometry: { type: 'Polygon', coordinates: [dot(f.lat!, f.lon!, f.impactKt)] } })), [list]);
  const latest = list[0];
  const lastFull = perYear.filter((y) => y.year < new Date().getUTCFullYear()).slice(-10);
  const maxY = Math.max(1, ...lastFull.map((y) => y.count));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Asteroids', to: '/asteroids' }, { label: 'Fireballs' }]}
        title="Fireballs"
        lede="Meteors bright enough to be caught by US government sensors as they blaze through the atmosphere, with where they were, how high, how fast and how much energy they carried."
      />
      {q.loading && !q.data && <LoadingBlock label="Loading fireball reports…" />}
      {q.error && !q.data && <ErrorState title="Fireball data is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {latest && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">{list.length.toLocaleString('en-US')} fireballs reported since {list[list.length - 1]!.date.slice(0, 4)}</h2>
            <p className="mt-2">
              The latest listed exploded on {dateFmt.format(new Date(latest.date))} at {where(latest)}{latest.altKm !== null ? `, ${latest.altKm.toFixed(0)} km up` : ''}, releasing about {tnt(latest.impactKt)}.
              Reports usually appear weeks to months after the event.
            </p>
            {q.data && <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="NASA/JPL CNEOS" copyStaleAfterMinutes={4 * 24 * 60} />}
          </section>
          <div className="mt-8">
            <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
              <ShapesMap areas={areas} fillOpacity={0.7} edgeOpacity={0} center={[0, 15]} zoom={0.6} ariaLabel={`World map of ${areas.length} fireballs with known locations`} className="h-[26rem]" />
            </Suspense>
            <p className="mt-2 text-sm text-muted">Bigger dots carried more energy; red ones more than a kiloton.</p>
          </div>
          <section aria-labelledby="big-heading" className="mt-10">
            <h2 id="big-heading" className="text-2xl">Most powerful</h2>
            <ol className="mt-3 max-w-3xl list-decimal space-y-1.5 pl-6">
              {biggest.map((f) => <li key={f.date}>{dateFmt.format(new Date(f.date))}: about {tnt(f.impactKt)}, {where(f)}{f.speedKms !== null ? `, ${f.speedKms.toFixed(1)} km/s` : ''}.</li>)}
            </ol>
          </section>
          <section aria-labelledby="recent-heading" className="mt-10">
            <h2 id="recent-heading" className="text-2xl">Latest reports</h2>
            <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5">
              {list.slice(0, 12).map((f) => <li key={f.date}>{dateFmt.format(new Date(f.date))}: {tnt(f.impactKt)}, {where(f)}{f.altKm !== null ? `, ${f.altKm.toFixed(0)} km up` : ''}.</li>)}
            </ul>
          </section>
          {lastFull.length > 0 && (
            <section aria-labelledby="yr-heading" className="mt-10">
              <h2 id="yr-heading" className="text-2xl">Per year</h2>
              <ol className="mt-3 max-w-xl list-none space-y-1.5 p-0">
                {lastFull.map((y) => (
                  <li key={y.year} className="grid grid-cols-[3.5rem_1fr_2.5rem] items-center gap-2 text-sm">
                    <span>{y.year}</span>
                    <span className="h-3 rounded bg-trace" style={{ width: `${(y.count / maxY) * 100}%` }} aria-hidden="true" />
                    <span className="tabular-nums">{y.count}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About fireballs</h2>
        <p className="mt-3">
          Several times a month somewhere on Earth, a rock from space a metre or so across hits the atmosphere and explodes in a flash brighter than
          the full Moon. Most burst high over the ocean and harm nothing. The biggest in this record, over Chelyabinsk, Russia, in February 2013, was
          a roughly 20 metre asteroid; its shock wave broke windows across the city. See how impacts scale in the <Link to="/asteroid-impact-calculator">asteroid impact calculator</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">Data: NASA/JPL Center for Near Earth Object Studies, Fireball Data API (sensor data from the US government). Impact energy is estimated from the light seen.</p>
      </section>
    </div>
  );
}
