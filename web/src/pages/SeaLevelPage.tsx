import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseSeaLevelTrends } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { distanceKm } from '../lib/geo';
import { GLOBAL_2006_2015_IN_PER_DECADE, GLOBAL_20TH_C_IN_PER_DECADE, shareSlower } from '../lib/seaLevelScenarios';

const StormMap = lazy(() => import('../components/StormMap'));
const COLORS = { fast: '#b91c1c', rising: '#f28c28', slow: '#e9c46a', falling: '#2a9d8f' };
const kind = (t: number) => (t >= 2 ? 'fast' : t >= 0.5 ? 'rising' : t >= 0 ? 'slow' : 'falling');
const fmt = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(Math.abs(n) < 10 ? 1 : 0)}`;

export default function SeaLevelPage() {
  usePageTitle('Sea level rise near me');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const year = now.getUTCFullYear();
  const { place, setPlace } = usePlace();
  const [showAll, setShowAll] = useState(false);
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const c = await fetchCached('noaa-sea-level-trends', s);
      return { fetchedAt: c.fetchedAt, gauges: parseSeaLevelTrends(c.body) };
    }, []),
    24 * 3_600_000,
    'sea level trends',
  );
  const gauges = q.data?.gauges ?? [];
  const near = useMemo(
    () => gauges.map((g) => ({ ...g, km: distanceKm(place.lat, place.lon, g.lat, g.lon) })).sort((a, b) => a.km - b.km).slice(0, 3),
    [gauges, place.lat, place.lon],
  );
  const ranked = useMemo(() => [...gauges].sort((a, b) => b.inchesPerDecade - a.inchesPerDecade), [gauges]);
  const points = useMemo(() => gauges.map((g) => ({ lat: g.lat, lon: g.lon, kind: kind(g.inchesPerDecade) })), [gauges]);
  const top = near[0];
  const closeEnough = top && top.km < 300;
  const list = showAll ? ranked : ranked.slice(0, 20);
  const mi = (k: number) => Math.round(k * 0.621);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Oceans', to: '/oceans' }, { label: 'Sea level rise' }]}
        title="Sea level rise near me"
        lede="How fast the sea has been rising (or falling) at the tide gauge nearest you, from NOAA’s long-term records at US coastal tide gauges, some going back over a century."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Loading sea level records…" />}
      {q.error && !q.data && <ErrorState title="Sea level records are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && top && (
        <>
          {closeEnough ? (
            <section aria-labelledby="here-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: COLORS[kind(top.inchesPerDecade)] }}>
              <h2 id="here-heading" className="text-sm font-medium text-muted">
                Nearest tide gauge: {top.name}, {mi(top.km)} miles from {place.name}
              </h2>
              <p className="mt-1 font-display text-3xl">
                {top.inchesPerDecade >= 0 ? 'Rising' : 'Falling'} {Math.abs(top.inchesPerDecade).toFixed(2)} inches per decade
              </p>
              {top.startYear && (
                <p className="mt-2 max-w-prose">
                  That is about {fmt(top.inchesPerDecade * ((year - top.startYear) / 10))} inches since records began here in {top.startYear}. If the same pace held, it
                  would be about {fmt(top.inchesPerDecade * ((2050 - year) / 10))} more inches by 2050.
                  {top.error != null && ` (The trend itself is known to within about ±${top.error.toFixed(2)} inches per decade.)`}
                </p>
              )}
              <p className="mt-2 max-w-prose">
                {(() => {
                  const pct = Math.round(shareSlower(top.inchesPerDecade, gauges.map((g) => g.inchesPerDecade)) * 100);
                  const vs20 = top.inchesPerDecade / GLOBAL_20TH_C_IN_PER_DECADE;
                  return `Faster than ${pct}% of the other ${gauges.length - 1} US gauges. The worldwide average was about ${GLOBAL_20TH_C_IN_PER_DECADE} inches per decade over most of the 20th century and ${GLOBAL_2006_2015_IN_PER_DECADE} from 2006 to 2015, so this gauge's long-term pace is ${
                    top.inchesPerDecade <= 0 ? 'below both, most likely because the land here is rising' : vs20 >= 1.15 ? `about ${vs20.toFixed(1)} times the 20th-century global pace` : vs20 >= 0.85 ? 'close to the 20th-century global pace' : 'slower than the 20th-century global pace'
                  }.`;
                })()}
              </p>
              <p className="mt-2 max-w-prose text-sm text-muted">
                A straight line from the past. Sea level rise is speeding up, so NOAA’s own projections for most of the US coast are higher than this.
              </p>
            </section>
          ) : (
            <p className="mt-8 text-muted">
              The nearest NOAA long-term tide gauge is {mi(top.km)} miles from {place.name} ({top.name}). These records cover US coasts and islands; pick a coastal
              place to see its trend.
            </p>
          )}

          <section aria-labelledby="map-heading" className="mt-10">
            <h2 id="map-heading" className="text-2xl">
              Every gauge
            </h2>
            <p className="mt-1 text-sm text-muted">
              {(
                [
                  ['fast', '2 inches per decade or more'],
                  ['rising', '0.5 to 2'],
                  ['slow', '0 to 0.5'],
                  ['falling', 'falling'],
                ] as const
              ).map(([k, label]) => (
                <span key={k} className="mr-4 inline-flex items-center gap-1">
                  <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: COLORS[k] }} aria-hidden="true" />
                  {label}
                </span>
              ))}
            </p>
            <div className="mt-3">
              <Suspense fallback={<div className="h-[24rem] rounded-md bg-surface" />}>
                <StormMap reports={points} ariaLabel={`Map of ${gauges.length} tide gauges coloured by sea level trend`} colors={COLORS} large={['fast']} />
              </Suspense>
            </div>
          </section>

          <section aria-labelledby="rank-heading" className="mt-10">
            <h2 id="rank-heading" className="text-2xl">
              Fastest rise first
            </h2>
            <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Sea level trends table, scrolls sideways">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="text-muted">
                  <tr className="border-b border-border">
                    <th scope="col" className="py-2 pr-3 font-normal">Tide gauge</th>
                    <th scope="col" className="py-2 pr-3 font-normal">Inches per decade</th>
                    <th scope="col" className="py-2 pr-3 font-normal">Record</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((g) => (
                    <tr key={g.id} className="border-b border-border/60">
                      <th scope="row" className="py-2 pr-3 text-left font-normal">
                        <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: COLORS[kind(g.inchesPerDecade)] }} aria-hidden="true" />
                        {g.name}
                      </th>
                      <td className="py-2 pr-3 tabular-nums">{fmt(g.inchesPerDecade)}</td>
                      <td className="py-2 pr-3 tabular-nums">{g.startYear && g.endYear ? `${g.startYear}–${g.endYear}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {ranked.length > 20 && (
              <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4 rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent">
                {showAll ? 'Show the top 20' : `Show all ${ranked.length}`}
              </button>
            )}
          </section>
          <div className="mt-6">
            <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="NOAA Tides and Currents (CO-OPS)" copyStaleAfterMinutes={40 * 24 * 60} refreshing={q.refreshing} onRefresh={q.refresh} />
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why it differs from place to place</h2>
        <p className="mt-3">
          Tide gauges measure the sea against the land they stand on. Along the Gulf Coast and Chesapeake Bay the land is sinking, so the sea rises faster there.
          In much of Alaska the land is still rebounding upward since the ice sheets melted, so the sea appears to fall. Worldwide, the average sea level has risen
          about 8 to 9 inches since 1880, and the pace has roughly doubled in the last few decades.
        </p>
        <p className="mt-3">
          For daily highs and lows see <Link to="/tide-times">tide times</Link>; for storm surge, the <Link to="/hurricane-tracker">hurricane tracker</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Source: NOAA Center for Operational Oceanographic Products and Services, relative sea level trends (linear fit to monthly means).</p>
      </section>
    </div>
  );
}
