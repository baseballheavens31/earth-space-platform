import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { OWNER_NAMES, parseSatcatCounts } from '../lib/serverCopies';

const n = (v: number) => v.toLocaleString('en-US');

export default function SpaceJunkPage() {
  usePageTitle('Space junk: how many objects are in orbit around Earth');
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('satcat-counts', s), []), 6 * 3_600_000, 'satellite counts');
  const c = q.data ? parseSatcatCounts(q.data.body) : null;
  const dead = c ? (c.byType.PAY ?? 0) - c.activePayloads : 0;
  const parts = c
    ? ([
        ['Working satellites', c.activePayloads, '#1e7b3a'],
        ['Dead satellites', dead, '#e3b23c'],
        ['Rocket bodies', c.byType['R/B'] ?? 0, '#e07b28'],
        ['Debris', c.byType.DEB ?? 0, '#c0271a'],
        ['Unknown', c.byType.UNK ?? 0, '#8a8f9c'],
      ] as [string, number, string][])
    : [];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Spaceflight', to: '/spacecraft' }, { label: 'Space junk' }]}
        title="How crowded is Earth’s orbit?"
        lede="Every tracked object circling Earth, counted each day from the public catalog: working satellites, dead ones, spent rocket stages and fragments of debris."
      />
      {q.loading && !q.data && <LoadingBlock label="Counting objects in orbit…" />}
      {q.error && !q.data && <ErrorState title="Satellite counts are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {c && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">{n(c.inOrbit)} tracked objects in orbit</h2>
            <p className="mt-2">
              Only {n(c.activePayloads)} of them ({Math.round((c.activePayloads / c.inOrbit) * 100)}%) are working satellites. The rest are dead satellites,
              spent rocket stages and debris. Another {n(c.decayed)} objects have already fallen back and burned up, and {n(c.beyondEarth)} are in orbit around
              the Sun, the Moon or other worlds.
            </p>
            {q.data && <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="CelesTrak" copyStaleAfterMinutes={3 * 24 * 60} />}
          </section>

          <section aria-labelledby="mix-heading" className="mt-10">
            <h2 id="mix-heading" className="text-2xl">What is up there</h2>
            <div className="mt-4 flex h-6 max-w-4xl overflow-hidden rounded" aria-hidden="true">
              {parts.map(([l, v, col]) => <span key={l} style={{ width: `${(v / c.inOrbit) * 100}%`, background: col }} />)}
            </div>
            <ul className="mt-3 grid max-w-4xl list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {parts.map(([l, v, col]) => (
                <li key={l} className="flex items-center gap-2">
                  <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm" style={{ background: col }} />
                  {l}: <span className="tabular-nums">{n(v)}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="orbit-heading">
              <h2 id="orbit-heading" className="text-2xl">By orbit</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">
                <li>Low Earth orbit, below 2,000 km: {n(c.byOrbit.leo)}</li>
                <li>Medium orbits, including GPS: {n(c.byOrbit.meo)}</li>
                <li>Geostationary ring, about 35,786 km up: {n(c.byOrbit.geo)}</li>
                <li>Long, stretched orbits: {n(c.byOrbit.heo)}</li>
              </ul>
            </section>
            <section aria-labelledby="own-heading">
              <h2 id="own-heading" className="text-2xl">Who owns them</h2>
              <ol className="mt-3 list-decimal space-y-1.5 pl-6">
                {c.topOwners.map(([o, k]) => <li key={o}>{OWNER_NAMES[o] ?? o}: <span className="tabular-nums">{n(k)}</span></li>)}
              </ol>
              <p className="mt-2 text-sm text-muted">Counts include debris from each country’s launches and broken-up satellites.</p>
            </section>
          </div>
        </>
      )}
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why it matters</h2>
        <p className="mt-3">
          At orbital speed, about 28,000 km/h in low orbit, even a paint fleck can pit a window, and a bolt can wreck a satellite. Every collision or
          explosion makes more fragments, which is why operators now steer satellites out of the way of debris and lower old ones so they burn up.
          Pieces smaller than about 10 cm are too small to track and are not counted here; there are thought to be around a million larger than 1 cm.
        </p>
        <p className="mt-3">Look up any object in the <Link to="/satellite-catalog">satellite catalog</Link>, or see <Link to="/starlink">Starlink trains</Link> tonight.</p>
        <p className="mt-4 text-sm text-muted">Data: CelesTrak satellite catalog (SATCAT), based on US Space Force tracking; counted daily on our server. Classified objects are not listed.</p>
      </section>
    </div>
  );
}
