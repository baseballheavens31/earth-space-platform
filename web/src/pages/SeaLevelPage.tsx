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
import { ProviderError } from '@esi/core';
import { parseMonthlyMeans } from '../lib/batch2';
import { COOPS_BASE } from '../lib/config';
import { monthlyMeanUrl, summarizeSeaLevel, type SeaLevelSummary } from '../lib/seaLevelMonthly';
import { distanceKm } from '../lib/geo';
import { GLOBAL_2006_2015_IN_PER_DECADE, GLOBAL_20TH_C_IN_PER_DECADE, shareSlower } from '../lib/seaLevelScenarios';

const StormMap = lazy(() => import('../components/StormMap'));
const COLORS = { fast: '#b91c1c', rising: '#f28c28', slow: '#e9c46a', falling: '#2a9d8f' };
const kind = (t: number) => (t >= 2 ? 'fast' : t >= 0.5 ? 'rising' : t >= 0 ? 'slow' : 'falling');
const fmt = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(Math.abs(n) < 10 ? 1 : 0)}`;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const signedIn = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(1)} in`;

async function loadMonthly(station: string, endYear: number, signal: AbortSignal): Promise<SeaLevelSummary | null> {
  let r: Response;
  try {
    r = await fetch(monthlyMeanUrl(COOPS_BASE, station, endYear), { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach NOAA Tides and Currents.');
  }
  if (!r.ok) throw new ProviderError('http', `NOAA Tides and Currents responded with an error (HTTP ${r.status}).`, r.status);
  return summarizeSeaLevel(parseMonthlyMeans(await r.json()));
}

/** Yearly mean sea level at one gauge, as a line on a shared scale in inches against the 1991–2020 average. */
function YearChart({ s, name }: { s: SeaLevelSummary; name: string }) {
  const ys = s.years;
  if (ys.length < 5) return null;
  const W = 640, H = 200, L = 64, B = 22;
  const lo = Math.min(...ys.map((y) => y.ft)), hi = Math.max(...ys.map((y) => y.ft));
  const x = (yr: number) => L + ((yr - ys[0]!.year) / Math.max(1, ys[ys.length - 1]!.year - ys[0]!.year)) * (W - L - 8);
  const y = (ft: number) => 8 + (1 - (ft - lo) / (hi - lo || 1)) * (H - B - 16);
  let d = '';
  ys.forEach((p, k) => {
    const gap = k > 0 && p.year - ys[k - 1]!.year > 1;
    d += `${k === 0 || gap ? 'M' : 'L'}${x(p.year).toFixed(1)},${y(p.ft).toFixed(1)}`;
  });
  const decade = Math.ceil(ys[0]!.year / 20) * 20;
  const ticks: number[] = [];
  for (let t = decade; t <= ys[ys.length - 1]!.year; t += 20) ticks.push(t);
  const spanIn = (hi - lo) * 12;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mt-4 w-full"
      role="img"
      aria-label={`Yearly average sea level at ${name}, ${ys[0]!.year} to ${ys[ys.length - 1]!.year}. The highest and lowest years are ${spanIn.toFixed(0)} inches apart. The table below lists every year.`}
    >
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={8} y2={H - B} className="stroke-border" strokeWidth="1" />
          <text x={x(t)} y={H - 6} textAnchor="middle" className="fill-muted text-[11px]">
            {t}
          </text>
        </g>
      ))}
      <text x={L - 8} y={y(hi) + 4} textAnchor="end" className="fill-muted text-[11px]">
        {signedIn((hi - s.latest12Ft) * 12)}
      </text>
      <text x={L - 8} y={y(lo) + 4} textAnchor="end" className="fill-muted text-[11px]">
        {signedIn((lo - s.latest12Ft) * 12)}
      </text>
      <line x1={L} x2={W - 8} y1={y(s.latest12Ft)} y2={y(s.latest12Ft)} className="stroke-muted" strokeDasharray="4 4" strokeWidth="1" />
      <path d={d} fill="none" stroke="#1f6fb2" strokeWidth="2" />
    </svg>
  );
}

function SeaLevelHistory({ station, name, year }: { station: string; name: string; year: number }) {
  const [table, setTable] = useState(false);
  const h = usePolled(
    useCallback((s: AbortSignal) => loadMonthly(station, year, s), [station, year]),
    24 * 3_600_000,
    'monthly sea level',
    `${station}-${year}`,
  );
  const s = h.data;
  return (
    <section aria-labelledby="hist-heading" className="mt-10">
      <h2 id="hist-heading" className="text-2xl">
        Sea level at {name}, year by year
      </h2>
      {h.loading && !h.data && <LoadingBlock label="Loading the monthly record…" />}
      {h.error && !h.data && <ErrorState title="The monthly record is unavailable" message={h.error.message} onRetry={h.refresh} />}
      {!h.loading && !h.error && !s && <p className="mt-2 text-muted">NOAA has no monthly sea level record for this gauge.</p>}
      {s && (
        <div aria-live="polite">
          <p className="mt-2 max-w-prose">
            {s.changeSinceStartIn !== null && s.startSpan
              ? `The last 12 months averaged ${signedIn(s.changeSinceStartIn)} against the first ten full years on record (${s.startSpan[0]}–${s.startSpan[1]}). `
              : ''}
            {s.vsNormalIn !== null ? `Against the 1991–2020 average it is ${signedIn(s.vsNormalIn)}. ` : ''}
            Highest month on record: {MONTHS[s.highest.month - 1]} {s.highest.year}; lowest: {MONTHS[s.lowest.month - 1]} {s.lowest.year}.
            {s.trend !== null && ` A straight line through every month gives ${s.trend >= 0 ? '+' : '−'}${Math.abs(s.trend).toFixed(2)} inches per decade.`}
          </p>
          <YearChart s={s} name={name} />
          <p className="mt-1 text-sm text-muted">
            Yearly averages of NOAA’s monthly mean sea level, in inches against the average of the latest 12 months (dashed line); years with fewer than 10 months of readings are left out. Storms and El Niño move single years up and down.
          </p>
          <button type="button" onClick={() => setTable((v) => !v)} aria-expanded={table} className="mt-3 rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent">
            {table ? 'Hide the yearly table' : `Show every year (${s.years.length})`}
          </button>
          {table && (
            <div className="mt-3 max-h-96 overflow-auto" tabIndex={0} role="region" aria-label="Yearly mean sea level table, scrolls">
              <table className="w-full max-w-md text-left text-sm">
                <thead className="text-muted">
                  <tr className="border-b border-border">
                    <th scope="col" className="py-2 pr-3 font-normal">Year</th>
                    <th scope="col" className="py-2 pr-3 font-normal">Against the latest 12 months</th>
                    <th scope="col" className="py-2 pr-3 font-normal">Months read</th>
                  </tr>
                </thead>
                <tbody>
                  {[...s.years].reverse().map((y) => (
                    <tr key={y.year} className="border-b border-border/60">
                      <th scope="row" className="py-1.5 pr-3 font-normal tabular-nums">{y.year}</th>
                      <td className="py-1.5 pr-3 tabular-nums">{signedIn((y.ft - s.latest12Ft) * 12)}</td>
                      <td className="py-1.5 pr-3 tabular-nums">{y.months}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 text-sm text-muted">Source: NOAA Tides and Currents (CO-OPS), monthly mean sea level at station {station}.</p>
        </div>
      )}
    </section>
  );
}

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

          {closeEnough && <SeaLevelHistory station={top.id} name={top.name} year={year} />}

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
