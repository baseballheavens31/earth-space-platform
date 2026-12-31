import { useCallback, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { PlanetSystems } from '../components/PlanetSystems';
import { earthLike, LY_PER_PC, parsePlanets, planetSystems, sizeClass, tally, type Planet } from '../lib/serverCopies';

const ly = (p: Planet) => (p.distancePc === null ? 'distance unknown' : `${Math.round(p.distancePc * LY_PER_PC).toLocaleString('en-US')} light years away`);
const describe = (p: Planet) =>
  [sizeClass(p.radiusEarth) + (p.radiusEarth !== null ? ` (${p.radiusEarth.toFixed(1)} × Earth’s width)` : ''), p.periodDays !== null ? `a year of ${p.periodDays < 2 ? `${(p.periodDays * 24).toFixed(0)} hours` : `${p.periodDays < 1000 ? p.periodDays.toFixed(p.periodDays < 10 ? 1 : 0) : Math.round(p.periodDays).toLocaleString('en-US')} days`}` : null, ly(p), p.year ? `found ${p.year} by ${p.method.toLowerCase()}` : null]
    .filter(Boolean)
    .join(', ');

export default function ExoplanetsPage() {
  usePageTitle('Exoplanets: every confirmed planet beyond the Solar System');
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('exoplanets', s), []), 24 * 3_600_000, 'exoplanet list');
  const all = useMemo(() => (q.data ? parsePlanets(q.data.body) : []), [q.data]);
  const [text, setText] = useState('');
  const id = useId();
  const stats = useMemo(() => {
    if (!all.length) return null;
    const years = tally(all.filter((p) => p.year), (p) => String(p.year)).sort((a, b) => Number(a[0]) - Number(b[0]));
    const thisYear = new Date().getUTCFullYear();
    return {
      methods: tally(all, (p) => p.method).slice(0, 6),
      sizes: tally(all, (p) => sizeClass(p.radiusEarth)),
      years: years.filter(([y]) => Number(y) >= thisYear - 14),
      nearest: all.filter((p) => p.distancePc !== null).sort((a, b) => a.distancePc! - b.distancePc!).slice(0, 8),
      earthish: all.filter(earthLike).sort((a, b) => (a.distancePc ?? 1e9) - (b.distancePc ?? 1e9)).slice(0, 10),
      newest: all.filter((p) => p.year === thisYear).length,
      systems: new Set(all.map((p) => p.host)).size,
      grouped: planetSystems(all),
    };
  }, [all]);
  const hits = useMemo(() => {
    const t = text.trim().toLowerCase();
    if (t.length < 2) return [];
    return all.filter((p) => p.name.toLowerCase().includes(t) || p.host.toLowerCase().includes(t)).slice(0, 25);
  }, [all, text]);
  const maxYear = stats ? Math.max(...stats.years.map(([, k]) => k)) : 1;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Solar system', to: '/planetary-positions' }, { label: 'Exoplanets' }]}
        title="Planets around other stars"
        lede="Every confirmed exoplanet, updated weekly from NASA’s Exoplanet Archive: how many there are, how they were found, the nearest ones, and the few that might be rocky and temperate."
      />
      {q.loading && !q.data && <LoadingBlock label="Loading the exoplanet list…" />}
      {q.error && !q.data && <ErrorState title="The exoplanet list is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {stats && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">{all.length.toLocaleString('en-US')} confirmed planets around {stats.systems.toLocaleString('en-US')} stars</h2>
            <p className="mt-2">{stats.newest > 0 ? `${stats.newest} have been confirmed so far this year. ` : ''}Most were found by watching a star dim as a planet passes in front of it.</p>
            {q.data && <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="NASA Exoplanet Archive" copyStaleAfterMinutes={10 * 24 * 60} />}
          </section>

          <form className="mt-8 max-w-md" onSubmit={(e) => e.preventDefault()} role="search">
            <label htmlFor={id} className="block text-sm font-medium">Find a planet or star</label>
            <input id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder="for example TRAPPIST-1 or Kepler-452" className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2" />
          </form>
          {text.trim().length >= 2 && (
            <section aria-live="polite" className="mt-3">
              {hits.length === 0 ? <p>No confirmed planets match “{text.trim()}”.</p> : (
                <ul className="max-w-3xl list-disc space-y-1.5 pl-5">{hits.map((p) => <li key={p.name}><span className="font-medium">{p.name}</span>: {describe(p)}.</li>)}</ul>
              )}
            </section>
          )}

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="near-heading">
              <h2 id="near-heading" className="text-2xl">Nearest</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">{stats.nearest.map((p) => <li key={p.name}><span className="font-medium">{p.name}</span>: {describe(p)}.</li>)}</ul>
            </section>
            <section aria-labelledby="earth-heading">
              <h2 id="earth-heading" className="text-2xl">Rocky-sized and temperate</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">{stats.earthish.map((p) => <li key={p.name}><span className="font-medium">{p.name}</span>: {describe(p)}, about {Math.round(p.tempK! - 273)}°C before any greenhouse warming.</li>)}</ul>
              <p className="mt-2 text-sm text-muted">0.5 to 1.6 times Earth’s width with an estimated temperature of −90°C to 40°C. Nobody yet knows whether any has air or water.</p>
            </section>
          </div>

          <PlanetSystems systems={stats.grouped.systems} multi={stats.grouped.multi} inMulti={stats.grouped.inMulti} total={all.length} />

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="year-heading">
              <h2 id="year-heading" className="text-2xl">Confirmed each year</h2>
              <ol className="mt-3 list-none space-y-1.5 p-0">
                {stats.years.map(([y, k]) => (
                  <li key={y} className="grid grid-cols-[3.5rem_1fr_3rem] items-center gap-2 text-sm">
                    <span>{y}</span><span className="h-3 rounded bg-trace" style={{ width: `${(k / maxYear) * 100}%` }} aria-hidden="true" /><span className="tabular-nums">{k}</span>
                  </li>
                ))}
              </ol>
            </section>
            <section aria-labelledby="how-heading">
              <h2 id="how-heading" className="text-2xl">How they were found</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">{stats.methods.map(([m, k]) => <li key={m}>{m}: {k.toLocaleString('en-US')}</li>)}</ul>
              <h3 className="mt-6 text-lg font-medium">By size</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">{stats.sizes.map(([m, k]) => <li key={m}>{m}: {k.toLocaleString('en-US')}</li>)}</ul>
            </section>
          </div>
        </>
      )}
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About the list</h2>
        <p className="mt-3">
          The first planets around a Sun-like star were confirmed in 1995. Space telescopes such as Kepler and TESS have since found thousands by the
          dips in starlight as planets cross their stars; others show up as a wobble in the star’s motion. Small planets far from their stars are the
          hardest to find, so the list is weighted toward big planets in tight orbits. See how far their light has travelled with the <Link to="/light-travel-time">light travel time</Link> tool.
        </p>
        <p className="mt-4 text-sm text-muted">This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with NASA under the Exoplanet Exploration Program. Values are the archive’s composite parameters.</p>
      </section>
    </div>
  );
}
