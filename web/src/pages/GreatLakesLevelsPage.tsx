import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { LAKES, parseMonthlyMeans, summarizeLake, type LakeSummary, type MonthLevel } from '../lib/batch2';
import { COOPS_BASE } from '../lib/config';
import { FT_TO_M, monthChange, rankForMonth, rankWords } from '../lib/greatLakes';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const mon = (r: MonthLevel) => `${MONTHS[r.month - 1]} ${r.year}`;
const inches = (ft: number) => {
  const i = Math.round(ft * 12);
  return i === 0 ? 'right at' : `${Math.abs(i)} ${Math.abs(i) === 1 ? 'inch' : 'inches'} ${i > 0 ? 'above' : 'below'}`;
};
/** Signed inches for the table, e.g. "+5 in", "−3 in", "0 in". */
const signedIn = (ft: number) => {
  const i = Math.round(ft * 12);
  return `${i > 0 ? '+' : i < 0 ? '\u2212' : ''}${Math.abs(i)} in`;
};
/** "rose 3 inches", "fell 1 inch", "held steady". */
const moved = (ft: number) => {
  const i = Math.round(ft * 12);
  return i === 0 ? 'held steady' : `${i > 0 ? 'rose' : 'fell'} ${Math.abs(i)} ${Math.abs(i) === 1 ? 'inch' : 'inches'}`;
};
const usualMove = (ft: number) => {
  const i = Math.round(ft * 12);
  return i === 0 ? 'usually changes little' : `usually ${i > 0 ? 'rises' : 'falls'} about ${Math.abs(i)} ${Math.abs(i) === 1 ? 'inch' : 'inches'}`;
};

async function loadLake(station: string, signal: AbortSignal): Promise<{ rows: MonthLevel[]; s: LakeSummary | null }> {
  const end = new Date();
  const params = new URLSearchParams({
    product: 'monthly_mean',
    station,
    begin_date: '19910101',
    end_date: `${end.getUTCFullYear()}1231`,
    datum: 'IGLD',
    units: 'english',
    time_zone: 'gmt',
    format: 'json',
    application: 'earth-space-platform',
  });
  let r: Response;
  try {
    r = await fetch(`${COOPS_BASE}?${params.toString()}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach NOAA Tides and Currents.');
  }
  if (!r.ok) throw new ProviderError('http', `NOAA Tides and Currents responded with an error (HTTP ${r.status}).`, r.status);
  const rows = parseMonthlyMeans(await r.json());
  return { rows, s: summarizeLake(rows) };
}

function Spark({ rows, normals }: { rows: MonthLevel[]; normals: (number | null)[] }) {
  const last = rows.slice(-60);
  if (last.length < 12) return null;
  const vals = last.map((r) => r.ft);
  const ns = last.map((r) => normals[r.month - 1]).filter((x): x is number => x !== null);
  const lo = Math.min(...vals, ...ns), hi = Math.max(...vals, ...ns);
  const W = 600, H = 120;
  const y = (v: number) => H - 8 - ((v - lo) / (hi - lo || 1)) * (H - 16);
  const x = (i: number) => (i / (last.length - 1)) * W;
  const line = last.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r.ft).toFixed(1)}`).join('');
  const norm = last.map((r, i) => (normals[r.month - 1] === null ? '' : `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(normals[r.month - 1]!).toFixed(1)}`)).join('');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={`Monthly level for the last ${last.length} months, against the 1991 to 2020 average.`}>
      <path d={norm} fill="none" className="stroke-muted" strokeDasharray="4 4" strokeWidth="1.5" />
      <path d={line} fill="none" stroke="#1f6fb2" strokeWidth="2.5" />
    </svg>
  );
}

export default function GreatLakesLevelsPage() {
  usePageTitle('Great Lakes water levels now vs normal');
  const q = usePolled(
    useCallback(async (s: AbortSignal) => Promise.all(LAKES.map((l) => loadLake(l.station, s).then((d) => ({ ...l, ...d })))), []),
    12 * 3_600_000,
    'Great Lakes levels',
  );
  const lakes = useMemo(
    () => (q.data ?? []).map((l) => ({ ...l, change: monthChange(l.rows), rank: rankForMonth(l.rows) })),
    [q.data],
  );
  const known = lakes.filter((l) => l.s && l.s.normal !== null);
  const above = known.filter((l) => Math.round((l.s!.latest.ft - l.s!.normal!) * 12) > 0).length;
  const below = known.filter((l) => Math.round((l.s!.latest.ft - l.s!.normal!) * 12) < 0).length;
  const headline =
    known.length === 0
      ? null
      : above === known.length
        ? `All ${known.length} lakes are above their usual level`
        : below === known.length
          ? `All ${known.length} lakes are below their usual level`
          : `${above} of ${known.length} lakes are above their usual level, ${below} below`;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Water', to: '/river-levels' }, { label: 'Great Lakes levels' }]}
        title="Great Lakes water levels now vs normal"
        lede="This month’s level on each Great Lake against its 1991–2020 average for the same month, a year ago and the highs and lows since 1991, from NOAA’s lake gauges."
      />

      {q.loading && !q.data && <LoadingBlock label="Reading the lake gauges…" />}
      {q.error && !q.data && <ErrorState title="Lake levels are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {headline && (
        <section aria-labelledby="glance-h" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="glance-h" className="text-2xl">
            {headline}
          </h2>
          <p className="mt-1 text-sm text-muted">Latest monthly average on each lake against the 1991–2020 average for the same month.</p>
          <div className="mt-4 overflow-x-auto" role="region" aria-label="Great Lakes levels at a glance, scrollable" tabIndex={0}>
            <table className="w-full min-w-[34rem] text-left">
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  <th scope="col" className="py-1.5 pr-3 font-medium">Lake</th>
                  <th scope="col" className="py-1.5 pr-3 font-medium">Level</th>
                  <th scope="col" className="py-1.5 pr-3 font-medium">Vs usual</th>
                  <th scope="col" className="py-1.5 pr-3 font-medium">Vs a year ago</th>
                  <th scope="col" className="py-1.5 font-medium">Since last month</th>
                </tr>
              </thead>
              <tbody>
                {lakes.map((l) =>
                  l.s ? (
                    <tr key={l.id} className="border-b border-border">
                      <th scope="row" className="py-1.5 pr-3 font-medium">
                        <a href={`#${l.id}-h`}>{l.name}</a>
                        <span className="block text-sm font-normal text-muted">{mon(l.s.latest)}</span>
                      </th>
                      <td className="py-1.5 pr-3 tabular-nums">
                        {l.s.latest.ft.toFixed(2)} ft
                        <span className="block text-sm text-muted">{(l.s.latest.ft * FT_TO_M).toFixed(2)} m</span>
                      </td>
                      <td className="py-1.5 pr-3 tabular-nums">{l.s.normal !== null ? signedIn(l.s.latest.ft - l.s.normal) : '—'}</td>
                      <td className="py-1.5 pr-3 tabular-nums">{l.s.yearAgo ? signedIn(l.s.latest.ft - l.s.yearAgo.ft) : '—'}</td>
                      <td className="py-1.5 tabular-nums">{l.change ? signedIn(l.change.changeFt) : '—'}</td>
                    </tr>
                  ) : null,
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-muted">Inches above (+) or below (−). Levels are above sea level on the IGLD 1985 datum.</p>
        </section>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {lakes.map((l) =>
          l.s ? (
            <section key={l.id} aria-labelledby={`${l.id}-h`} className="border-t-4 border-trace bg-surface px-5 py-5">
              <h2 id={`${l.id}-h`} className="text-2xl">
                {l.name}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {mon(l.s.latest)} average at {l.gauge}
              </p>
              <p className="mt-3 font-display text-4xl tabular-nums">
                {l.s.latest.ft.toFixed(2)} ft <span className="text-xl text-muted">({(l.s.latest.ft * FT_TO_M).toFixed(2)} m)</span>
              </p>
              <ul className="mt-3 list-none space-y-1 p-0">
                {l.s.normal !== null && (
                  <li>
                    <strong>{inches(l.s.latest.ft - l.s.normal)}</strong> the usual {MONTHS[l.s.latest.month - 1]} level
                  </li>
                )}
                {l.s.yearAgo && <li>{inches(l.s.latest.ft - l.s.yearAgo.ft)} a year ago</li>}
                {l.change && (
                  <li>
                    {moved(l.change.changeFt)} since {MONTHS[l.change.prev.month - 1]}
                    {l.change.usualFt !== null && (
                      <>
                        ; between {MONTHS[l.change.prev.month - 1]} and {MONTHS[l.s.latest.month - 1]} it {usualMove(l.change.usualFt)}
                      </>
                    )}
                  </li>
                )}
                {l.rank && (
                  <li>
                    The {rankWords(l.rank.rank, l.rank.of)} {MONTHS[l.s.latest.month - 1]} of the {l.rank.of} since {l.rank.since}
                  </li>
                )}
                <li>
                  Highest since 1991: {l.s.highest.ft.toFixed(2)} ft in {mon(l.s.highest)}
                </li>
                <li>
                  Lowest since 1991: {l.s.lowest.ft.toFixed(2)} ft in {mon(l.s.lowest)}
                </li>
              </ul>
              <Spark rows={l.rows} normals={l.s.normals} />
              <p className="text-sm text-muted">
                Last five years (solid) against the average for each month (dashed).{' '}
                <a href={`https://tidesandcurrents.noaa.gov/stationhome.html?id=${l.station}`} rel="noopener">
                  Gauge page
                </a>
              </p>
            </section>
          ) : (
            <section key={l.id} className="border-t-4 border-border px-5 py-5">
              <h2 className="text-2xl">{l.name}</h2>
              <p className="mt-2">The gauge at {l.gauge} has no recent monthly average.</p>
            </section>
          ),
        )}
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why the lakes rise and fall</h2>
        <p className="mt-3">
          Lake levels follow a yearly rhythm: lowest in winter, when evaporation is high and water is locked up as snow, and highest in summer after the spring melt and
          rain. Over years they swing by several feet as wet and dry spells come and go; the record highs of 2019 and 2020 followed some of the wettest years on record, only a few years after Lakes Michigan and Huron hit their lowest level on record in January 2013.
        </p>
        <p className="mt-3">
          Levels are heights above a common reference, the International Great Lakes Datum, so the lakes can be compared. Lakes Michigan and Huron are joined at the
          Straits of Mackinac and stand at the same level. One gauge can read high or low for a few hours when wind pushes water across a lake; monthly averages smooth
          that out.
        </p>
        <p className="mt-3">
          See river levels on the <Link to="/river-levels">rivers page</Link> and the coasts on <Link to="/sea-level">sea level rise near me</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Monthly mean water levels from NOAA CO-OPS (Tides and Currents), IGLD 1985, in feet. One gauge per lake; the lake-wide average can differ by an inch or two.</p>
      </section>
    </div>
  );
}
