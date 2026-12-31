import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { monthRanks, ordinal, rankWords, trendPerDecade } from '../lib/climateRecords';
import { MONTHS_LONG, loadGlobalTemp, preindustrialOffset, yearToDate, yearlyMeans, type TempYear } from '../lib/batch13';


const fmt = (c: number) => `${c >= 0 ? '+' : '−'}${Math.abs(c).toFixed(2)} °C`;
const fmtF = (c: number) => `${c >= 0 ? '+' : '−'}${Math.abs(c * 1.8).toFixed(1)} °F`;

/** Warming stripes as bars: one per year, blue below the 1901–2000 average and red above. */
function Chart({ years, offset }: { years: TempYear[]; offset: number }) {
  const W = 760, H = 320, L = 44, R = 8, T = 16, B = 30;
  const lo = Math.min(...years.map((y) => y.anomaly), -0.6), hi = Math.max(...years.map((y) => y.anomaly), 1.4);
  const bw = (W - L - R) / years.length;
  const X = (i: number) => L + i * bw;
  const Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const ticks = [-0.5, 0, 0.5, 1, 1.5].filter((t) => t >= lo - 0.01 && t <= hi + 0.01);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Global temperature by year, ${years[0]!.year} to ${years.at(-1)!.year}, against the 1901 to 2000 average`}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} className="stroke-border" strokeWidth={t === 0 ? 1.5 : 1} />
          <text x={L - 6} y={Y(t) + 4} textAnchor="end" fontSize="11" className="fill-muted">{t > 0 ? `+${t}` : t}</text>
        </g>
      ))}
      <line x1={L} x2={W - R} y1={Y(offset)} y2={Y(offset)} className="stroke-muted" strokeDasharray="4 3" />
      <text x={W - R - 6} y={Y(offset) + 14} textAnchor="end" fontSize="11" className="fill-muted">1850–1900 average (pre-industrial)</text>
      {years.map((y, i) => (
        <rect key={y.year} x={X(i)} width={Math.max(1, bw - 0.6)} y={Math.min(Y(0), Y(y.anomaly))} height={Math.max(1, Math.abs(Y(y.anomaly) - Y(0)))} fill={y.anomaly >= 0 ? '#c0271a' : '#2f6fb5'} opacity={0.35 + Math.min(0.65, Math.abs(y.anomaly) / 1.3)}>
          <title>{`${y.year}: ${fmt(y.anomaly)} against 1901–2000, ${fmt(y.anomaly - offset)} since pre-industrial`}</title>
        </rect>
      ))}
      {[1850, 1900, 1950, 2000].map((yr) => {
        const i = years.findIndex((y) => y.year === yr);
        return i < 0 ? null : <text key={yr} x={X(i)} y={H - 8} fontSize="11" className="fill-muted">{yr}</text>;
      })}
      <text x={W - R} y={H - 8} textAnchor="end" fontSize="11" className="fill-muted">{years.at(-1)!.year}</text>
    </svg>
  );
}

export default function GlobalTemperaturePage() {
  usePageTitle('Global temperature: how warm is the world this year?');
  const q = usePolled(useCallback((s: AbortSignal) => loadGlobalTemp(s), []), 24 * 3_600_000, 'temperature record');
  const months = q.data;
  const stats = useMemo(() => {
    if (!months) return null;
    const offset = preindustrialOffset(months);
    const years = yearlyMeans(months);
    const complete = years.filter((y) => y.months === 12);
    const ytd = yearToDate(months);
    const warmest = [...complete].sort((a, b) => b.anomaly - a.anomaly).slice(0, 10);
    const last = months.at(-1)!;
    const byMonth = monthRanks(months.map((m) => ({ year: m.year, month: m.month, value: m.anomaly })), last.year);
    const pts = complete.map((y) => ({ year: y.year, value: y.anomaly }));
    const lastFull = complete.at(-1)?.year ?? last.year - 1;
    const since1975 = trendPerDecade(pts, 1975, lastFull);
    const since1850 = trendPerDecade(pts, complete[0]?.year ?? 1850, lastFull);
    const decades: { decade: number; anomaly: number }[] = [];
    for (let d = Math.floor((complete[0]?.year ?? 1850) / 10) * 10; d + 9 <= lastFull; d += 10) {
      const v = complete.filter((y) => y.year >= d && y.year <= d + 9);
      if (v.length === 10) decades.push({ decade: d, anomaly: v.reduce((a, y) => a + y.anomaly, 0) / 10 });
    }
    return { offset, complete, ytd, warmest, last, byMonth, since1975, since1850, lastFull, decades: decades.slice(-6) };
  }, [months]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'Global temperature' }]}
        title="How warm is the world this year?"
        lede="The average temperature of the whole planet, land and ocean, month by month since 1850, from NOAA’s global record."
      />
      {q.loading && !months && <LoadingBlock label="Loading NOAA’s temperature record…" />}
      {q.error && !months && <ErrorState title="The temperature record is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {stats && stats.ytd && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {stats.ytd.through === 12 ? stats.ytd.year : `January to ${MONTHS_LONG[stats.ytd.through - 1]} ${stats.ytd.year}`}: {fmt(stats.ytd.anomaly - stats.offset)} warmer than before the industrial age
            </h2>
            <p className="mt-2">
              That is {fmt(stats.ytd.anomaly)} ({fmtF(stats.ytd.anomaly)}) above the 20th-century average and {rankWords(stats.ytd.rank, 'warmest')} such stretch in {stats.ytd.of} years of
              records. {MONTHS_LONG[stats.last.month - 1]} {stats.last.year} alone was {fmt(stats.last.anomaly - stats.offset)} above pre-industrial.
            </p>
          </section>

          <figure className="mt-8">
            <Chart years={stats.complete} offset={stats.offset} />
            <figcaption className="mt-2 text-sm text-muted">
              Each bar is one year’s global average against NOAA’s 1901–2000 average: blue cooler, red warmer. The dashed line marks the 1850–1900 average, the usual stand-in for pre-industrial.
            </figcaption>
          </figure>

          {stats.byMonth.length > 0 && (
            <section aria-labelledby="month-heading" className="mt-10">
              <h2 id="month-heading" className="text-2xl">{stats.last.year} month by month</h2>
              <p className="mt-2 max-w-prose">Each month against the same month of every year since {stats.complete[0]?.year ?? 1850}.</p>
              <div className="mt-3 max-w-2xl overflow-x-auto" tabIndex={0} role="region" aria-label={`${stats.last.year} month by month, scrollable`}>
                <table className="w-full text-left text-sm tabular-nums">
                  <thead>
                    <tr className="border-b border-border">
                      <th scope="col" className="py-2 pr-4">Month</th>
                      <th scope="col" className="py-2 pr-4">Above pre-industrial</th>
                      <th scope="col" className="py-2 pr-4">Against 1901–2000</th>
                      <th scope="col" className="py-2">Rank</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.byMonth.map((m) => (
                      <tr key={m.month} className="border-b border-border">
                        <th scope="row" className="py-1.5 pr-4 font-normal">{MONTHS_LONG[m.month - 1]}</th>
                        <td className="py-1.5 pr-4">{fmt(m.value - stats.offset)}</td>
                        <td className="py-1.5 pr-4">{fmt(m.value)}</td>
                        <td className="py-1.5">{m.rank === 1 ? `Warmest ${MONTHS_LONG[m.month - 1]} on record` : `${ordinal(m.rank)} warmest of ${m.of}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {stats.since1975 !== null && (
            <section aria-labelledby="rate-heading" className="mt-10">
              <h2 id="rate-heading" className="text-2xl">How fast the world is warming</h2>
              <p className="mt-2 max-w-prose">
                Since 1975 the trend has been {fmt(stats.since1975).replace('+', '')} per decade ({fmtF(stats.since1975).replace('+', '')}), against{' '}
                {fmt(stats.since1850 ?? 0).replace('+', '')} per decade over the whole record since {stats.complete[0]?.year}
                {stats.since1850 && stats.since1850 > 0 && stats.since1975 > stats.since1850 * 1.5 ? `, so recent warming is about ${(stats.since1975 / stats.since1850).toFixed(1)} times as fast` : ''}. These are straight-line trends through every complete year up to {stats.lastFull}.
              </p>
              {stats.decades.length > 0 && (
                <ul className="mt-3 max-w-md space-y-1 tabular-nums">
                  {stats.decades.map((d) => (
                    <li key={d.decade} className="flex justify-between border-b border-border py-1">
                      <span>{d.decade}s average</span>
                      <span>{fmt(d.anomaly - stats.offset)} above pre-industrial</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section aria-labelledby="warm-heading" className="mt-10">
            <h2 id="warm-heading" className="text-2xl">Warmest years on record</h2>
            <ol className="mt-3 max-w-md list-decimal space-y-1 pl-6 tabular-nums">
              {stats.warmest.map((y) => <li key={y.year}>{y.year}: {fmt(y.anomaly - stats.offset)} above pre-industrial</li>)}
            </ol>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What the numbers mean</h2>
        <p className="mt-3">
          A degree or so sounds small, but this is the average over the whole planet, day and night, for a whole year; the coldest part of the last ice age
          was only about 6 °C colder than the pre-industrial world. The 1.5 °C figure in the Paris Agreement refers to warming averaged over about 20 years,
          so one year above it is not the same as passing the limit. Most of the warming since 1850 comes from greenhouse gases released by burning
          fossil fuels; El Niño years add a temporary boost on top.
        </p>
        <p className="mt-3">
          See the greenhouse gases behind it on the <Link to="/climate">climate page</Link> and <Link to="/methane">methane</Link>, and the current state of the Pacific on the <Link to="/el-nino">El Niño page</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">
          Data: NOAA National Centers for Environmental Information, Climate at a Glance: Global Time Series (NOAAGlobalTemp), land and ocean combined. Recent
          months are preliminary. Pre-industrial is taken as the 1850–1900 average of the same record.
        </p>
      </section>
    </div>
  );
}

