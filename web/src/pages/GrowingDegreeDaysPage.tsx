import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { inNwsCoverage } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadStationTemps } from '../lib/acis';
import { tidyAcisName } from '../lib/batch3';
import { daysAheadOfNormal, GDD_BASES, gddBetween, gddByMonth, gddDay, gddRunning, type GddMethod, type TempDay } from '../lib/degreeDays';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const n0 = (v: number) => Math.round(v).toLocaleString('en-US');
const mdLabel = (md: string) => `${MONTH_NAMES[Number(md.slice(0, 2)) - 1]} ${Number(md.slice(3))}`;
const ahead = (d: number | null) => (d === null ? '' : d === 0 ? 'right on normal' : d > 0 ? `about ${d} day${d === 1 ? '' : 's'} ahead of normal` : `about ${-d} day${d === -1 ? '' : 's'} behind normal`);

/** Running totals for one year from the start date, as an SVG line chart with the 1991–2020 normal. */
function Chart({ series, year }: { series: { label: string; color: string; dash?: string; points: { date: string; v: number }[] }[]; year: number }) {
  const W = 640, H = 240, L = 48, B = 24;
  const max = Math.max(50, ...series.flatMap((s) => s.points.map((p) => p.v)));
  const dayOf = (iso: string) => (Date.parse(`${iso}T00:00:00Z`) - Date.UTC(Number(iso.slice(0, 4)), 0, 1)) / 86_400_000;
  const x = (iso: string) => L + (dayOf(iso) / 365) * (W - L - 8);
  const y = (v: number) => H - B - (v / max) * (H - B - 10);
  const step = max > 4000 ? 1000 : max > 2000 ? 500 : max > 800 ? 200 : 100;
  return (
    <figure className="mt-4">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-2xl" role="img" aria-label={`Growing degree days added up through ${year}, against the normal. The month table below has the same numbers.`}>
        {Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step).map((v) => (
          <g key={v}>
            <line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={0.12} />
            <text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize={11} fill="currentColor">
              {n0(v)}
            </text>
          </g>
        ))}
        {MONTHS.map((m, i) => (
          <text key={m} x={x(`${year}-${String(i + 1).padStart(2, '0')}-15`)} y={H - 6} textAnchor="middle" fontSize={11} fill="currentColor">
            {m}
          </text>
        ))}
        {series.map((s) =>
          s.points.length > 1 ? (
            <polyline key={s.label} fill="none" stroke={s.color} strokeWidth={2.5} strokeDasharray={s.dash} points={s.points.map((p) => `${x(`${year}${p.date.slice(4)}`).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')} />
          ) : null,
        )}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-4 text-sm">
        {series.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-2">
            <svg width="24" height="6" aria-hidden="true">
              <line x1="0" x2="24" y1="3" y2="3" stroke={s.color} strokeWidth={3} strokeDasharray={s.dash} />
            </svg>
            {s.label}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

function DayCalculator({ base, method }: { base: number; method: GddMethod }) {
  const [hi, setHi] = useState('82');
  const [lo, setLo] = useState('58');
  const h = Number(hi), l = Number(lo);
  const ok = hi.trim() !== '' && lo.trim() !== '' && Number.isFinite(h) && Number.isFinite(l) && h >= l && h < 140 && l > -80;
  const g = ok ? gddDay(h, l, base, method) : null;
  const input = 'mt-1 w-28 rounded-lg border border-border bg-bg px-3 py-2 text-base';
  return (
    <section aria-labelledby="gdd-calc-h" className="mt-12 max-w-prose">
      <h2 id="gdd-calc-h" className="text-2xl">
        Growing degree days calculator for one day
      </h2>
      <p className="mt-2 text-muted">Uses the base and method chosen above.</p>
      <div className="mt-3 flex flex-wrap gap-4">
        <label className="flex flex-col text-sm">
          High (°F)
          <input id="gdd-high" inputMode="decimal" value={hi} onChange={(e) => setHi(e.target.value)} className={input} />
        </label>
        <label className="flex flex-col text-sm">
          Low (°F)
          <input id="gdd-low" inputMode="decimal" value={lo} onChange={(e) => setLo(e.target.value)} className={input} />
        </label>
      </div>
      <p id="gdd-calc-result" className="mt-3 text-lg" aria-live="polite">
        {g === null ? (
          'Enter a high and a low in °F, with the high at least as warm as the low.'
        ) : method === 'corn' ? (
          <>
            <strong>{g.toFixed(1)} GDD</strong>: ({Math.max(50, Math.min(86, h))} + {Math.max(50, Math.min(86, l))}) ÷ 2 − 50, with the high capped at 86 °F and the low
            raised to 50 °F.
          </>
        ) : (
          <>
            <strong>{g.toFixed(1)} GDD</strong>: ({h} + {l}) ÷ 2 − {base}
            {g === 0 ? ', which is below the base, so the day adds nothing.' : '.'}
          </>
        )}
      </p>
    </section>
  );
}

export default function GrowingDegreeDaysPage() {
  usePageTitle('Growing degree days near me');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [base, setBase] = useState(50);
  const [corn, setCorn] = useState(false);
  const [start, setStart] = useState('01-01');
  const method: GddMethod = base === 50 && corn ? 'corn' : 'average';
  const year = now.getUTCFullYear();
  const q = usePolled(
    useCallback(
      (s: AbortSignal) => (inNwsCoverage(place.lat, place.lon) ? loadStationTemps(place.lat, place.lon, new Date(Date.UTC(new Date().getUTCFullYear() - 1, 0, 1)), s) : Promise.resolve(null)),
      [place.lat, place.lon],
    ),
    6 * 3_600_000,
    'growing degree days',
    `${place.lat},${place.lon}`,
  );
  const rows: TempDay[] = q.data?.rows ?? [];
  const lastData = [...rows].reverse().find((r) => r.high !== null && r.low !== null)?.date ?? null;
  const thisFrom = `${year}-${start}`, lastFrom = `${year - 1}-${start}`;
  const lastTo = lastData ? `${year - 1}${lastData.slice(4)}` : `${year - 1}-12-31`;
  const begun = lastData !== null && lastData >= thisFrom;
  const thisYear = begun ? gddBetween(rows, thisFrom, lastData!, base, method) : null;
  const lastSame = begun ? gddBetween(rows, lastFrom, lastTo, base, method) : null;
  const runThis = begun ? gddRunning(rows, thisFrom, lastData!, base, method) : [];
  const lastSeason = gddBetween(rows, lastFrom, `${year - 1}-12-31`, base, method);
  const runLast = gddRunning(rows, lastFrom, `${year - 1}-12-31`, base, method);
  const lastAhead = daysAheadOfNormal(runLast);
  const thisAhead = daysAheadOfNormal(runThis);
  const monthsLast = gddByMonth(rows, year - 1, base, method);
  const monthsThis = gddByMonth(rows, year, base, method);
  const startMonth = Number(start.slice(0, 2));
  const station = q.data?.station;
  const baseLabel = method === 'corn' ? 'base 50 °F, 86/50 corn method' : `base ${base} °F`;
  const startInput = `${year}-${start}`;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate normals', to: '/climate-normals' }, { label: 'Growing degree days' }]}
        title="Growing degree days near me"
        lede="Growing degree days (GDD) add up the warmth crops and insects need to grow. See the total since any date at the nearest NOAA weather station, against last year and the 1991–2020 normal, for corn, wheat and other crops."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-6 flex flex-wrap items-end gap-4">
        <label className="flex flex-col text-sm">
          Base temperature
          <select id="gdd-base" value={base} onChange={(e) => setBase(Number(e.target.value))} className="mt-1 rounded-lg border border-border bg-bg px-3 py-2 text-base">
            {GDD_BASES.map((b) => (
              <option key={b.base} value={b.base}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          Start counting from
          <input
            id="gdd-start"
            type="date"
            value={startInput}
            min={`${year}-01-01`}
            max={`${year}-12-31`}
            onChange={(e) => /^\d{4}-\d{2}-\d{2}$/.test(e.target.value) && setStart(e.target.value.slice(5))}
            className="mt-1 rounded-lg border border-border bg-bg px-3 py-2 text-base"
          />
        </label>
        {base === 50 && (
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input id="gdd-corn" type="checkbox" checked={corn} onChange={(e) => setCorn(e.target.checked)} className="h-5 w-5" />
            Corn method (cap at 86 °F, floor at 50 °F)
          </label>
        )}
      </div>
      <p className="mt-2 text-sm text-muted">Use your planting date, or 1 January for the calendar year. The same date is used for last year.</p>

      {q.loading && !q.data && <LoadingBlock label="Loading daily highs and lows…" />}
      {q.error && !q.data && <ErrorState title="Station temperatures are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">
          Growing degree days here come from NOAA’s US weather stations, and there is none reporting near {place.name}. For a place outside the US, the{' '}
          <Link to="/climate-normals">climate normals</Link> page has typical monthly highs and lows you can use with the calculator below.
        </p>
      )}

      {q.data && station && (
        <section aria-labelledby="gdd-sum-h" className="mt-8 max-w-prose border-l-4 border-accent bg-surface px-5 py-5" aria-live="polite">
          {begun && thisYear ? (
            <>
              <h2 id="gdd-sum-h" className="text-2xl">
                {n0(thisYear.total)} growing degree days since {mdLabel(start)} ({baseLabel})
              </h2>
              <p className="mt-2">
                {thisYear.normal !== null && <>A typical year has {n0(thisYear.normal)} by now{thisAhead !== null ? `, so this year is ${ahead(thisAhead)}` : ''}. </>}
                {lastSame && lastSame.reported > 0 && <>Last year had {n0(lastSame.total)} by the same date.</>}
              </p>
            </>
          ) : (
            <>
              <h2 id="gdd-sum-h" className="text-2xl">
                Last season: {n0(lastSeason.total)} growing degree days from {mdLabel(start)} to December 31, {year - 1} ({baseLabel})
              </h2>
              <p className="mt-2">
                {lastSeason.normal !== null && <>A typical year has {n0(lastSeason.normal)}{lastAhead !== null ? `; ${year - 1} finished ${ahead(lastAhead)}` : ''}. </>}
                Counting for {year} starts on {mdLabel(start)}.
              </p>
            </>
          )}
          <p className="mt-2 text-sm text-muted">
            At {tidyAcisName(station.name)}, {Math.round(station.km * 0.621371)} miles from {place.name}
            {lastData ? `, with readings to ${mdLabel(lastData.slice(5))}` : ''}.
            {thisYear && thisYear.reported < thisYear.days ? ` The station missed ${thisYear.days - thisYear.reported} day${thisYear.days - thisYear.reported === 1 ? '' : 's'}, so the total may be a little low.` : ''}
          </p>
        </section>
      )}

      {q.data && station && (
        <section aria-labelledby="gdd-chart-h" className="mt-10">
          <h2 id="gdd-chart-h" className="text-2xl">
            Growing degree days added up, {year - 1} and {year}
          </h2>
          <Chart
            year={year - 1}
            series={[
              { label: `${year - 1}`, color: '#4f6bd8', points: runLast.map((p) => ({ date: p.date, v: p.total })) },
              ...(runThis.length ? [{ label: `${year}`, color: '#b8461b', points: runThis.map((p) => ({ date: p.date, v: p.total })) }] : []),
              { label: 'Normal (1991–2020)', color: '#6b7280', dash: '6 4', points: runLast.filter((p) => p.normal !== null).map((p) => ({ date: p.date, v: p.normal! })) },
            ]}
          />
        </section>
      )}

      {q.data && station && (
        <section aria-labelledby="gdd-months-h" className="mt-10 max-w-2xl">
          <h2 id="gdd-months-h" className="text-2xl">
            Growing degree days by month
          </h2>
          <p className="mt-2 text-muted">Each month’s total ({baseLabel}). Months before your start date are counted here too.</p>
          <table className="mt-3 w-full border-collapse text-left tabular-nums">
            <thead>
              <tr className="border-b border-border text-sm text-muted">
                <th scope="col" className="py-2 pr-3 font-medium">Month</th>
                <th scope="col" className="py-2 pr-3 font-medium">{year}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{year - 1}</th>
                <th scope="col" className="py-2 font-medium">Normal</th>
              </tr>
            </thead>
            <tbody>
              {monthsLast.map((m, i) => (
                <tr key={m.month} className={`border-b border-border ${m.month < startMonth ? 'text-muted' : ''}`}>
                  <th scope="row" className="py-2 pr-3 font-normal">{MONTH_NAMES[i]}</th>
                  <td className="py-2 pr-3">{monthsThis[i]!.total !== null ? n0(monthsThis[i]!.total!) : '—'}</td>
                  <td className="py-2 pr-3">{m.total !== null ? n0(m.total) : '—'}</td>
                  <td className="py-2">{m.normal !== null ? n0(m.normal) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-muted">— means the month has not started, or the station missed more than a fifth of its days.</p>
        </section>
      )}

      <DayCalculator base={base} method={method} />

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How growing degree days work</h2>
        <p className="mt-3">
          Plants and insects grow only when it is warmer than a base temperature, and faster the warmer it gets. Each day adds its average temperature minus the base:
          a day with a high of 80 °F and a low of 60 °F adds 20 GDD at base 50 °F. Days colder than the base add nothing. Adding the days up tells you how far along a
          crop or a pest should be, far better than counting calendar days.
        </p>
        <p className="mt-3">
          Corn growers in the US use the 86/50 method: highs above 86 °F count as 86 and lows below 50 °F count as 50, because corn grows no faster above 86 °F. A
          typical corn hybrid emerges after about 100 to 120 GDD from planting and needs roughly 2,400 to 2,800 to reach maturity; the seed bag gives the figure for
          each hybrid.
        </p>
        <p className="mt-3">
          Growing degree days in °C are 5/9 of those in °F (base 10 °C matches base 50 °F). Where the season starts depends on the{' '}
          <Link to="/frost-dates">last spring frost</Link>; what survives winter depends on your <Link to="/hardiness-zone">hardiness zone</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: daily highs and lows and 1991–2020 daily normals from NOAA’s Regional Climate Centers (ACIS), nearest station that reports every day; recent days are
          preliminary. Normal GDD are worked out from the normal high and low of each day, so they can be a few percent below the average of each year’s GDD. US only.
        </p>
      </section>
    </div>
  );
}
