import { useCallback, useMemo } from 'react';
import { completedMinimums, minimumRank, parseSeaIce, seaIceVsAverage, type SeaIceHemisphere } from '@esi/core';
import { DataFreshness } from './DataFreshness';
import { ErrorState, LoadingBlock } from './States';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

const W = 1000;
const H = 260;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_BEFORE = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
/** Position in the year 0..365, with 29 February sharing 28 February's slot so leap years line up. */
const doy = (md: string) => DAYS_BEFORE[Number(md.slice(0, 2)) - 1]! + Math.min(Number(md.slice(3, 5)), md.startsWith('02') ? 28 : 31) - 1;
const fmtDay = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const mkm = (v: number) => `${v.toFixed(2)} million km²`;

function HemisphereChart({ h, name }: { h: SeaIceHemisphere; name: string }) {
  const thisYear = h.lastDate.slice(0, 4);
  const lastYear = String(Number(thisYear) - 1);
  const ys = [...h.climatology.values(), ...h.recent.map((d) => d.extent)];
  const lo = Math.max(0, Math.floor(Math.min(...ys)) - 1);
  const hi = Math.ceil(Math.max(...ys)) + 1;
  const x = (d: number) => (d / 364) * W;
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const path = (pts: [number, number][]) => {
    let d = '';
    let prev = -10;
    for (const [px, v] of pts) {
      d += `${d && px - prev <= 3 ? 'L' : 'M'}${x(px).toFixed(1)},${y(v).toFixed(1)}`;
      prev = px;
    }
    return d;
  };
  const clim = [...h.climatology.entries()].filter(([md]) => md !== '02-29').map(([md, v]) => [doy(md), v] as [number, number]);
  const year = (yr: string) =>
    h.recent.filter((r) => r.date.startsWith(yr)).map((r) => [doy(r.date.slice(5)), r.extent] as [number, number]);
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / 2) * 2; v <= hi; v += 2) ticks.push(v);
  const last = h.recent.at(-1)!;

  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-6 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {ticks.map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${(y(v) / H) * 100}%` }}>
              {v}
            </span>
          ))}
        </div>
        <div
          className="paper relative h-60 flex-1 overflow-hidden"
          role="img"
          aria-label={`${name} sea ice extent through the year: ${thisYear}, ${lastYear} and the 1981 to 2010 average. A summary is above the chart and yearly minimums are in a table below.`}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {DAYS_BEFORE.slice(1).map((d) => (
              <line key={d} x1={x(d)} x2={x(d)} y1="0" y2={H} stroke="#0a1020" strokeOpacity="0.2" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={path(clim)} fill="none" stroke="#0a1020" strokeWidth="2" strokeDasharray="7 5" vectorEffect="non-scaling-stroke" />
            <path d={path(year(lastYear))} fill="none" stroke="#5b6b82" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
            <path d={path(year(thisYear))} fill="none" stroke="var(--color-trace)" strokeWidth="2.6" vectorEffect="non-scaling-stroke" />
          </svg>
          <span
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-trace ring-2 ring-white"
            style={{ left: `${(x(doy(last.date.slice(5))) / W) * 100}%`, top: `${(y(last.extent) / H) * 100}%` }}
            aria-hidden="true"
          />
        </div>
      </div>
      <div className="relative ml-8 mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {MONTHS.map((m, i) => (
          <span key={m} className="absolute" style={{ left: `${(x(DAYS_BEFORE[i]! + 2) / W) * 100}%` }}>
            {i % 2 === 0 ? m : <span className="max-sm:hidden">{m}</span>}
          </span>
        ))}
      </div>
    </figure>
  );
}

function Hemisphere({ h, which }: { h: SeaIceHemisphere; which: 'north' | 'south' }) {
  const name = which === 'north' ? 'Arctic' : 'Antarctic';
  const now = seaIceVsAverage(h);
  const mins = useMemo(() => completedMinimums(h, which), [h, which]);
  const latestMin = mins.at(-1);
  const rank = latestMin ? minimumRank(mins, latestMin.year) : null;
  const lowest = [...mins].sort((a, b) => a.extent - b.extent)[0];
  const ord = (n: number) => {
    if (n === 1) return 'lowest';
    const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th');
    return `${n}${suffix} lowest`;
  };

  return (
    <div>
      <h3 className="font-display text-2xl">{name}</h3>
      <p className="mt-2">
        On {fmtDay(now.date)}, sea ice covered <strong>{mkm(now.extent)}</strong>
        {now.difference !== null && (
          <>
            , {mkm(Math.abs(now.difference))} {now.difference < 0 ? 'below' : 'above'} the 1981 to 2010 average for that date
          </>
        )}
        .
      </p>
      <div className="mt-4">
        <HemisphereChart h={h} name={name} />
      </div>
      {latestMin && rank && lowest && (
        <p className="mt-3 text-muted">
          The {latestMin.year} minimum was {mkm(latestMin.extent)} on {fmtDay(latestMin.date)}, the {ord(rank)} of {mins.length} years since
          1979.
          {lowest.year !== latestMin.year && (
            <>
              {' '}
              The record low is {lowest.year}, at {mkm(lowest.extent)}.
            </>
          )}
        </p>
      )}
      <details className="mt-3">
        <summary className="cursor-pointer text-accent">Show every year's minimum</summary>
        <div
          className="mt-3 max-h-72 overflow-auto rounded-md border border-border"
          role="region"
          aria-label={`${name} yearly minimums, scrollable`}
          tabIndex={0}
        >
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{name} sea ice: lowest daily extent each year</caption>
            <thead className="sticky top-0 bg-surface-2 text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  Year
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Lowest extent (million km²)
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {[...mins].reverse().map((m) => (
                <tr key={m.year} className="border-t border-border">
                  <td className="px-3 py-1.5 tabular-nums">{m.year}</td>
                  <td className="px-3 py-1.5 tabular-nums">{m.extent.toFixed(2)}</td>
                  <td className="px-3 py-1.5">{fmtDay(m.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

export function SeaIce() {
  const res = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('nsidc-sea-ice', signal);
      return { fetchedAt: c.fetchedAt, summary: parseSeaIce(c.body) };
    }, []),
    3_600_000,
    'sea ice data',
  );
  return (
    <>
      {res.loading && <LoadingBlock className="mt-4" label="Loading sea ice data…" />}
      {!res.data && res.error && !res.loading && (
        <div className="mt-4">
          <ErrorState title="Sea ice data is unavailable" message={res.error.message} onRetry={res.refresh} />
        </div>
      )}
      {res.data && (
        <>
          <div className="mt-3">
            <DataFreshness
              fetchedAt={res.data.fetchedAt}
              generatedAt={null}
              sourceName="NSIDC Sea Ice Index (copied daily by our server)" copyStaleAfterMinutes={3000}
              refreshing={res.refreshing}
              onRefresh={res.refresh}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-1 w-6 bg-trace" aria-hidden="true" /> {res.data.summary.north.lastDate.slice(0, 4)}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block h-0.5 w-6 bg-[#5b6b82]" aria-hidden="true" />{' '}
              {Number(res.data.summary.north.lastDate.slice(0, 4)) - 1}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="inline-block w-6 border-t-2 border-dashed border-current" aria-hidden="true" /> 1981 to 2010 average
            </span>
            <span>Million km².</span>
          </div>
          <div className="mt-6 grid gap-12 lg:grid-cols-2">
            <Hemisphere h={res.data.summary.north} which="north" />
            <Hemisphere h={res.data.summary.south} which="south" />
          </div>
        </>
      )}
    </>
  );
}
