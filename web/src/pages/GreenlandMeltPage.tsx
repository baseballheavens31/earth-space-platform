import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { meltSeasonSummary } from '../lib/climateRecords';
import { doyToDate, meltTotal, parseMelt, peak } from '../lib/serverCopies';

const dayFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });

export default function GreenlandMeltPage() {
  usePageTitle('Greenland ice sheet melt: this year against the average');
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('nsidc-greenland-melt', s), []), 6 * 3_600_000, 'Greenland melt data');
  const m = useMemo(() => (q.data ? parseMelt(q.data.body) : null), [q.data]);
  const years = m ? Object.keys(m.years).map(Number).sort((a, b) => a - b) : [];
  const cur = years[years.length - 1];
  const prev = years.filter((y) => y !== 2012 && y !== cur).pop();
  const curSeries = cur !== undefined && m ? m.years[String(cur)] ?? [] : [];
  const curPeak = peak(curSeries);
  const lastDoy = curSeries.length ? curSeries[curSeries.length - 1]![0] : 0;
  const thisYear = new Date().getUTCFullYear();
  // A season is over once it reaches late October, or when NSIDC has not published a newer year.
  const complete = lastDoy >= 300 || (cur !== undefined && cur < thisYear);
  const ratio = m && curSeries.length ? meltTotal(curSeries) / meltTotal(m.median.filter(([d]) => d <= lastDoy)) : null;

  const compare = m && cur !== undefined
    ? ([
        [String(cur), curSeries],
        ...(prev !== undefined ? [[String(prev), m.years[String(prev)] ?? []]] : []),
        ['2012 (record)', m.years['2012'] ?? []],
        ['1981–2010 median', m.median],
      ] as [string, [number, number][]][])
        .map(([label, series]) => ({ label, s: meltSeasonSummary(series, m.median, m.iceSheetKm2), year: label === '1981–2010 median' ? 2001 : Number(label.slice(0, 4)) }))
        .filter((r) => r.s)
    : [];

  const W = 760, H = 300, L = 56, R = 12, T = 12, B = 30;
  const maxKm2 = m ? Math.max(...Object.values(m.years).flat().map(([, v]) => v), ...m.median.map(([, v]) => v)) : 1;
  const X = (doy: number) => L + ((doy - 91) / (304 - 91)) * (W - L - R);
  const Y = (v: number) => T + (1 - v / maxKm2) * (H - T - B);
  const path = (s: [number, number][]) => s.map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const lines = m && cur !== undefined
    ? ([
        ['median', '1981–2010 median', m.median, 'stroke-muted', 2, '5 4'],
        ['2012', '2012 (record)', m.years['2012'] ?? [], 'stroke-warn', 1.5, undefined],
        ...(prev !== undefined ? [[String(prev), String(prev), m.years[String(prev)] ?? [], 'stroke-accent', 1.5, undefined]] : []),
        [String(cur), String(cur), curSeries, 'stroke-trace', 2.5, undefined],
      ] as [string, string, [number, number][], string, number, string | undefined][])
    : [];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'Greenland melt' }]}
        title="Greenland ice sheet melt"
        lede="How much of Greenland’s ice sheet has melting at its surface each day of the melt season, April to October, compared with 2012’s record and the 1981 to 2010 median."
      />
      {q.loading && !q.data && <LoadingBlock label="Loading melt data…" />}
      {q.error && !q.data && <ErrorState title="Melt data is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {m && cur !== undefined && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {ratio !== null ? `${cur}: ${Math.round(ratio * 100)}% of ${complete ? 'a normal season’s' : 'the usual'} melt${complete ? '' : ' so far'}` : `${cur} melt season`}
            </h2>
            <p className="mt-2">
              {curPeak ? `Melting peaked on ${dayFmt.format(doyToDate(cur, curPeak.doy))}, across ${Math.round(curPeak.km2).toLocaleString('en-US')} km², ${Math.round((curPeak.km2 / m.iceSheetKm2) * 100)}% of the ice sheet. ` : ''}
              In July 2012 surface melt briefly covered almost the whole ice sheet, the most in the satellite record.
            </p>
            {cur < thisYear && (
              <p className="mt-2">
                NSIDC has not yet published melt data for {thisYear}, so this shows {cur}, the latest season available{lastDoy < 300 ? `, with readings through ${dayFmt.format(doyToDate(cur, lastDoy))}` : ''}.
              </p>
            )}
            {q.data && <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="NSIDC" copyStaleAfterMinutes={4 * 24 * 60} />}
          </section>
          <figure className="mt-8">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Daily melt area for ${cur}, ${prev ?? ''}, 2012 and the 1981 to 2010 median, April to October`}>
              {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                <g key={f}>
                  <line x1={L} x2={W - R} y1={Y(maxKm2 * f)} y2={Y(maxKm2 * f)} className="stroke-border" strokeWidth="1" />
                  <text x={L - 6} y={Y(maxKm2 * f) + 4} textAnchor="end" fontSize="11" className="fill-muted">{Math.round((maxKm2 * f) / 1000).toLocaleString('en-US')}k</text>
                </g>
              ))}
              {[['Apr', 91], ['May', 121], ['Jun', 152], ['Jul', 182], ['Aug', 213], ['Sep', 244], ['Oct', 274]].map(([mo, d]) => (
                <text key={mo} x={X(Number(d))} y={H - 8} fontSize="11" className="fill-muted">{mo}</text>
              ))}
              {lines.map(([k, , s, cls, w, dash]) => <path key={k} d={path(s)} fill="none" className={cls} strokeWidth={w} strokeDasharray={dash} />)}
            </svg>
            <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {lines.map(([k, label, , cls, , dash]) => (
                <span key={k} className="flex items-center gap-1.5">
                  <svg width="22" height="6" aria-hidden="true"><line x1="0" x2="22" y1="3" y2="3" className={cls} strokeWidth="3" strokeDasharray={dash} /></svg>
                  {label}
                </span>
              ))}
              <span className="text-muted">Area with surface melt, square kilometres.</span>
            </figcaption>
          </figure>
          {compare.length > 1 && (
            <section aria-labelledby="cmp-heading" className="mt-10">
              <h2 id="cmp-heading" className="text-2xl">Seasons compared</h2>
              <p className="mt-2 max-w-prose text-muted">
                Total melt adds up the melting area of every day {complete ? 'of the season' : `to ${dayFmt.format(doyToDate(cur, lastDoy))}`}, against the median season over the same days.
              </p>
              <div className="mt-3 max-w-3xl overflow-x-auto" tabIndex={0} role="region" aria-label="Melt seasons compared, scrollable">
                <table className="w-full text-left text-sm tabular-nums">
                  <thead>
                    <tr className="border-b border-border">
                      <th scope="col" className="py-2 pr-4">Season</th>
                      <th scope="col" className="py-2 pr-4">Total melt vs median</th>
                      <th scope="col" className="py-2 pr-4">Biggest melt day</th>
                      <th scope="col" className="py-2 pr-4">Share of ice sheet</th>
                      <th scope="col" className="py-2">Days with 10%+ melting</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compare.map(({ label, s, year }) => (
                      <tr key={label} className="border-b border-border">
                        <th scope="row" className="py-1.5 pr-4 font-normal">{label}</th>
                        <td className="py-1.5 pr-4">{s!.totalVsMedian === null ? '–' : `${Math.round(s!.totalVsMedian * 100)}%`}</td>
                        <td className="py-1.5 pr-4">{dayFmt.format(doyToDate(year, s!.peakDoy))}, {Math.round(s!.peakKm2).toLocaleString('en-US')} km²</td>
                        <td className="py-1.5 pr-4">{Math.round(s!.peakShare * 100)}%</td>
                        <td className="py-1.5">{s!.daysOverTenth}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why it matters</h2>
        <p className="mt-3">
          Greenland holds enough ice to raise sea level about 7 metres if it all melted. Surface melt is only part of the story: meltwater can refreeze,
          and glaciers also lose ice by calving into the sea. Since the 1990s Greenland has lost more ice each year than snowfall replaces, and it is one
          of the biggest sources of today’s sea level rise. See what a higher sea would cover on the <Link to="/sea-level-rise-map">sea level rise map</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">Data: National Snow and Ice Data Center (NSIDC), Greenland Today, from passive microwave satellites. The median uses 1981–2010; early years had readings every other day, filled from the neighbouring days.</p>
      </section>
    </div>
  );
}
