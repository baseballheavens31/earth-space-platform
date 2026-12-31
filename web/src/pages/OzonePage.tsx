import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseOzone } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { ordinal, rankOf } from '../lib/climateRecords';

const NORTH_AMERICA_MKM2 = 24.7; // for scale: North America's area, million km²

export default function OzonePage() {
  usePageTitle('The ozone hole, year by year');
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const c = await fetchCached('nasa-ozone-hole', s);
      return { fetchedAt: c.fetchedAt, years: parseOzone(c.body) };
    }, []),
    24 * 3_600_000,
    'ozone hole data',
  );
  const ys = q.data?.years ?? [];
  const s = useMemo(() => {
    if (!ys.length) return null;
    const latest = ys[ys.length - 1]!;
    const biggest = [...ys].sort((a, b) => b.areaMkm2 - a.areaMkm2)[0]!;
    const peak = ys.filter((y) => y.year >= 1995 && y.year <= 2010);
    const recent = ys.slice(-10);
    const avg = (a: typeof ys) => a.reduce((t, y) => t + y.areaMkm2, 0) / a.length;
    const areaRank = rankOf(ys, latest.year, (y) => y.areaMkm2)!;
    const depthRank = rankOf(ys, latest.year, (y) => y.minDu, true)!;
    const since1992 = ys.filter((y) => y.year >= 1992);
    const smallRank = rankOf(since1992, latest.year, (y) => y.areaMkm2, true);
    const lowest = [...ys].sort((a, b) => a.minDu - b.minDu)[0]!;
    return { latest, biggest, lowest, areaRank, depthRank, smallRank, n1992: since1992.length, peakAvg: avg(peak), recentAvg: avg(recent), recentFrom: recent[0]!.year };
  }, [ys]);

  // Chart: bars of hole area per year.
  const W = 720;
  const H = 240;
  const maxA = 30;
  const first = ys[0]?.year ?? 1979;
  const last = ys[ys.length - 1]?.year ?? 2025;
  const span = Math.max(1, last - first + 1);
  const bw = W / span;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'Ozone layer' }]}
        title="The ozone hole, year by year"
        lede="How big the ozone hole over Antarctica has been every spring since 1979, from NASA satellite measurements, and why it is slowly healing."
      />

      {q.loading && !q.data && <LoadingBlock label="Loading ozone records…" />}
      {q.error && !q.data && <ErrorState title="Ozone records are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {s && (
        <>
          <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{s.latest.year} ozone hole, average size</dt>
              <dd className="mt-1 font-display text-3xl">{s.latest.areaMkm2.toFixed(1)} million km²</dd>
              <dd className="text-sm text-muted">{Math.round((s.latest.areaMkm2 / NORTH_AMERICA_MKM2) * 100)}% of the area of North America</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Biggest on record</dt>
              <dd className="mt-1 font-display text-3xl">
                {s.biggest.year}: {s.biggest.areaMkm2.toFixed(1)}
              </dd>
              <dd className="text-sm text-muted">million km²</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Average, last 10 years vs 1995–2010</dt>
              <dd className="mt-1 font-display text-3xl">
                {s.recentAvg.toFixed(1)} vs {s.peakAvg.toFixed(1)}
              </dd>
              <dd className="text-sm text-muted">million km², {s.recentFrom}–{s.latest.year}</dd>
            </div>
          </dl>

          <section aria-labelledby="rank-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="rank-heading" className="text-2xl">
              {s.latest.year}: the {ordinal(s.areaRank.rank)} largest ozone hole in {s.areaRank.of} years of records
            </h2>
            <p className="mt-2">
              {s.smallRank && s.smallRank.rank <= s.n1992 / 2
                ? s.smallRank.rank === 1
                  ? 'No year since 1992, when the hole reached its modern size, has had a smaller one. '
                  : `Since 1992, when the hole reached its modern size, only ${s.smallRank.rank - 1} ${s.smallRank.rank - 1 === 1 ? 'year has' : 'years have'} had a smaller one. `
                : ''}
              The lowest ozone measured over Antarctica that season was {s.latest.minDu.toFixed(0)} Dobson units, the {ordinal(s.depthRank.rank)} lowest
              on record (the lowest of all was {s.lowest.minDu.toFixed(0)} in {s.lowest.year}; about 220 is where scientists start calling it a hole).
              {s.areaRank.rank <= 10 && ' A large hole is not by itself a sign the recovery has stalled: a cold, steady polar vortex makes a big hole even as the chemicals that cause it decline.'}
            </p>
          </section>

          <section aria-labelledby="chart-heading" className="mt-10">
            <h2 id="chart-heading" className="text-2xl">
              Size each year
            </h2>
            <p className="mt-1 text-sm text-muted">Average area from 7 September to 13 October, when the hole is largest. No data for 1995.</p>
            <svg
              viewBox={`0 -14 ${W} ${H + 38}`}
              className="mt-3 w-full"
              role="img"
              aria-label={`Bar chart of ozone hole size from ${first} to ${last}: it grew fast through the 1980s, peaked around ${s.biggest.year} at ${s.biggest.areaMkm2} million square kilometres, and has been smaller on average since.`}
            >
              {[0, 10, 20, 30].map((v) => (
                <g key={v}>
                  <line x1={0} x2={W} y1={H - (v / maxA) * H} y2={H - (v / maxA) * H} stroke="currentColor" strokeOpacity="0.12" />
                  <text x={2} y={H - (v / maxA) * H - 3} fontSize="11" fill="currentColor" opacity="0.6">
                    {v}
                  </text>
                </g>
              ))}
              {ys.map((y) => {
                const h = (y.areaMkm2 / maxA) * H;
                return (
                  <rect key={y.year} x={(y.year - first) * bw + 1} y={H - h} width={Math.max(1, bw - 2)} height={h} fill={y.year === s.latest.year ? '#d7263d' : '#5aa9e6'}>
                    <title>{`${y.year}: ${y.areaMkm2} million km², lowest ozone ${y.minDu} DU`}</title>
                  </rect>
                );
              })}
              {[1980, 1990, 2000, 2010, 2020].filter((t) => t >= first && t <= last).map((t) => (
                <text key={t} x={(t - first) * bw + bw / 2} y={H + 16} fontSize="11" textAnchor="middle" fill="currentColor" opacity="0.7">
                  {t}
                </text>
              ))}
            </svg>
          </section>
          <details className="mt-6">
            <summary className="cursor-pointer text-accent">Show every year as a table</summary>
            <div className="mt-3 max-h-96 max-w-xl overflow-auto" tabIndex={0} role="region" aria-label="Ozone hole every year, scrollable">
              <table className="w-full text-left text-sm tabular-nums">
                <caption className="sr-only">Antarctic ozone hole each year: average area and lowest ozone, with ranks</caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="py-2 pr-4">Year</th>
                    <th scope="col" className="py-2 pr-4">Area (million km²)</th>
                    <th scope="col" className="py-2 pr-4">Size rank</th>
                    <th scope="col" className="py-2">Lowest ozone (DU)</th>
                  </tr>
                </thead>
                <tbody>
                  {[...ys].reverse().map((y) => (
                    <tr key={y.year} className="border-b border-border">
                      <th scope="row" className="py-1.5 pr-4 font-normal">{y.year}</th>
                      <td className="py-1.5 pr-4">{y.areaMkm2.toFixed(1)}</td>
                      <td className="py-1.5 pr-4">{ordinal(rankOf(ys, y.year, (v) => v.areaMkm2)!.rank)} largest</td>
                      <td className="py-1.5">{y.minDu.toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <div className="mt-4">
            <DataFreshness fetchedAt={q.data!.fetchedAt} generatedAt={null} sourceName="NASA Ozone Watch" copyStaleAfterMinutes={10 * 24 * 60} refreshing={q.refreshing} onRefresh={q.refresh} />
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What the ozone hole is</h2>
        <p className="mt-3">
          The ozone layer, 15 to 35 km up, absorbs most of the Sun’s harmful ultraviolet light. Every southern spring (September to November), chlorine and bromine
          from old refrigerants and sprays destroy ozone over Antarctica, thinning it into a “hole”. The 1987 Montreal Protocol phased those chemicals out, and the
          hole has been shrinking slowly since about 2000.
        </p>
        <p className="mt-3">
          Weather in the stratosphere makes it vary a lot from year to year: 2019 was unusually small because a sudden warming high above Antarctica stopped ozone
          loss early. The latest United Nations assessment (2022) expects the Antarctic ozone layer to recover to 1980 levels around 2066.
        </p>
        <p className="mt-3">
          The hole is mainly over Antarctica, but ozone also matters for everyday sunburn risk: see the <Link to="/uv-index">UV index</Link> for your place.
        </p>
        <p className="mt-3 text-sm text-muted">Source: NASA Ozone Watch (TOMS, OMI and OMPS satellite data, gaps filled from NASA GMAO reanalysis).</p>
      </section>
    </div>
  );
}
