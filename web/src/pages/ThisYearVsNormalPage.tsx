import { useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadLongRecordStation, loadMonthly, loadMonthlyRecord } from '../lib/acis';
import { tidyAcisName } from '../lib/batch3';
import { parseMonthly } from '../lib/batch6';
import { parsePorMonthly, rankWords, rankYear } from '../lib/climateRank';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = MONTHS.map((m) => m.slice(0, 3));

export default function ThisYearVsNormalPage() {
  usePageTitle('This year vs normal: temperature and rain near me');
  const nowMs = useNow(12 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  // The calendar year and month at the place, not in UTC: on New Year's Eve evening in the Americas, UTC has already moved on.
  const [localYear, localMonth] = new Intl.DateTimeFormat('en-CA', { timeZone: place.tz ?? undefined, year: 'numeric', month: '2-digit' })
    .format(now)
    .split('-')
    .map(Number) as [number, number];
  const [sp, setSp] = useSearchParams();
  const asked = Number(sp.get('y'));
  const years = Array.from({ length: 6 }, (_, i) => localYear - i);
  const pickedYear = years.includes(asked) && asked !== localYear ? asked : null;
  const setYear = (y: number) => {
    const next = new URLSearchParams(sp);
    if (y === localYear) next.delete('y');
    else next.set('y', String(y));
    setSp(next, { replace: true });
  };

  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const st = await loadLongRecordStation(place.lat, place.lon, s);
        if (!st) return null;
        let year = pickedYear ?? localYear;
        let months = parseMonthly(await loadMonthly(st.uid, year, s));
        let fellBack = false;
        // In the first days of January the new year has nothing yet: show the year just finished.
        if (!pickedYear && !months.some((x) => x.avg !== null)) {
          year -= 1;
          fellBack = true;
          months = parseMonthly(await loadMonthly(st.uid, year, s));
        }
        // The ranking is a bonus: if the long record fails, the month-by-month comparison still shows.
        const record = await loadMonthlyRecord(st.uid, year, s).then(parsePorMonthly, (e: Error) => {
          if (e.name === 'AbortError') throw e;
          return null;
        });
        return { st, year, months, fellBack, record };
      },
      [place.lat, place.lon, pickedYear, localYear],
    ),
    12 * 3_600_000,
    'this year’s climate',
    `${place.lat},${place.lon},${pickedYear ?? localYear}`,
  );
  const year = q.data?.year ?? pickedYear ?? localYear;
  const current = year === localYear;
  const m = (q.data?.months ?? []).filter((x) => x.avg !== null && x.avgNormal !== null);
  const warmer = m.filter((x) => x.avg! > x.avgNormal!).length;
  const meanDep = m.length ? m.reduce((a, x) => a + (x.avg! - x.avgNormal!), 0) / m.length : 0;
  const rain = (q.data?.months ?? []).filter((x) => x.pcpn !== null && x.pcpnNormal !== null);
  const rainTot = rain.reduce((a, x) => a + x.pcpn!, 0), rainNorm = rain.reduce((a, x) => a + x.pcpnNormal!, 0);
  const maxDep = Math.max(4, ...m.map((x) => Math.abs(x.avg! - x.avgNormal!)));
  // Complete months only: the current month is still running.
  const rank = q.data?.record ? rankYear(q.data.record, year, current ? localMonth - 1 : 12) : null;
  const span = rank ? (rank.through === 12 ? `the whole of ${year}` : rank.through === 1 ? `January ${year}` : `January to ${MONTHS[rank.through - 1]} ${year}`) : '';
  const tempF = (v: number | null) => (v !== null ? `${v.toFixed(1)}°F` : '—');
  const inch = (v: number | null) => (v !== null ? v.toFixed(2) : '—');

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'This year vs normal' }]}
        title={current ? `This year vs normal: ${year} so far` : `${year} vs normal`}
        lede="Month by month, how much warmer or cooler and wetter or drier the year has been at the nearest long-running weather station, compared with the 1991–2020 normals, and where it ranks in the station’s whole record."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <fieldset className="mt-6">
        <legend className="text-sm text-muted">Year</legend>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={y === year}
              onClick={() => setYear(y)}
              className={`rounded-md border px-2.5 py-1.5 text-sm ${y === year ? 'border-trace bg-surface-2 font-medium' : 'border-border'}`}
            >
              {y}
            </button>
          ))}
        </div>
      </fieldset>

      {q.loading && !q.data && <LoadingBlock label="Comparing with normal…" />}
      {q.error && !q.data && <ErrorState title="Climate data is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && (q.data === null || (q.data && m.length === 0)) && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">No US station with normals near {place.name}.</p>
      )}

      {q.data && m.length > 0 && (
        <>
          <section aria-labelledby="sum-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {Math.abs(meanDep) < 0.3
                ? `${year}: about normal${current ? ' so far' : ''}`
                : `${year}: ${Math.abs(meanDep).toFixed(1)}°F ${meanDep > 0 ? 'warmer' : 'cooler'} than normal${current ? ' so far' : ''}`}
            </h2>
            {q.data.fellBack && <p className="mt-2">{localYear} has no data yet, so this shows {year}.</p>}
            <p className="mt-2">
              {warmer} of {m.length} months ran warmer than normal.
              {rain.length > 0 && rainNorm > 0 ? ` Rain and melted snow: ${rainTot.toFixed(1)} inches, ${Math.round((rainTot / rainNorm) * 100)}% of the normal ${rainNorm.toFixed(1)} for these months.` : ''}
            </p>
            {rank && (
              <p className="mt-2">
                In the station’s record back to {rank.firstYear}, {span} was the <strong>{rankWords(rank.warmRank, rank.years, 'warmest', 'coolest')}</strong> of {rank.years}{' '}
                years at {rank.avg.toFixed(1)}°F
                {rank.wetRank !== null && rank.pcpn !== null ? (
                  <>
                    {' '}and the <strong>{rankWords(rank.wetRank, rank.wetYears, 'wettest', 'driest')}</strong> of {rank.wetYears} with {rank.pcpn.toFixed(1)} inches
                  </>
                ) : null}
                . Warmest: {rank.warmest.year} at {rank.warmest.avg.toFixed(1)}°F; coolest: {rank.coldest.year} at {rank.coldest.avg.toFixed(1)}°F, over the same months.
              </p>
            )}
            <p className="mt-2 text-sm text-muted">
              {tidyAcisName(q.data.st.name)}, {Math.round(q.data.st.km * 0.621371)} miles from {place.name}.{current ? ' The current month is partial and is left out of the ranking.' : ''}
            </p>
          </section>

          <section aria-labelledby="months-heading" className="mt-10">
            <h2 id="months-heading" className="text-2xl">Month by month</h2>
            <ul className="mt-3 max-w-3xl list-none p-0">
              {q.data.months.map((x) => {
                const dep = x.avg !== null && x.avgNormal !== null ? x.avg - x.avgNormal : null;
                const pct = x.pcpn !== null && x.pcpnNormal ? Math.round((x.pcpn / x.pcpnNormal) * 100) : null;
                if (dep === null && pct === null) return null;
                return (
                  <li key={x.month} className="grid grid-cols-[6.5rem_minmax(0,1fr)_9.5rem] items-center gap-3 border-t border-border py-2">
                    <span>{MONTHS[x.month - 1]}</span>
                    <span className="relative block h-5" aria-hidden="true">
                      <span className="absolute left-1/2 top-0 h-5 w-px bg-border" />
                      {dep !== null && (
                        <span
                          className="absolute top-1 h-3 rounded"
                          style={{ background: dep >= 0 ? '#c0271a' : '#1f6fb2', width: `${(Math.abs(dep) / maxDep) * 50}%`, left: dep >= 0 ? '50%' : `${50 - (Math.abs(dep) / maxDep) * 50}%` }}
                        />
                      )}
                    </span>
                    <span className="text-sm tabular-nums">
                      {dep !== null ? `${dep >= 0 ? '+' : '−'}${Math.abs(dep).toFixed(1)}°F` : '—'}
                      {pct !== null ? `, rain ${pct}%` : ''}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-sm text-muted">Bars show each month’s average temperature above (red) or below (blue) normal.</p>
          </section>

          <section aria-labelledby="table-heading" className="mt-10">
            <h2 id="table-heading" className="text-2xl">The numbers</h2>
            <div className="mt-3 overflow-x-auto" role="region" aria-label="Monthly numbers table, scrolls sideways on small screens" tabIndex={0}>
              <table className="w-full min-w-[36rem] max-w-3xl text-left">
                <caption className="sr-only">Average temperature and precipitation in {year} with the 1991 to 2020 normals</caption>
                <thead className="text-sm text-muted">
                  <tr>
                    {['Month', 'Average', 'Normal', 'Difference', 'Rain (in)', 'Normal (in)'].map((h) => (
                      <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {q.data.months
                    .filter((x) => x.avg !== null || x.pcpn !== null)
                    .map((x) => {
                      const dep = x.avg !== null && x.avgNormal !== null ? x.avg - x.avgNormal : null;
                      return (
                        <tr key={x.month} className="border-t border-border tabular-nums">
                          <th scope="row" className="py-2 pr-3 font-normal">
                            {SHORT[x.month - 1]}
                            {current && x.month === localMonth ? ' (so far)' : ''}
                          </th>
                          <td className="py-2 pr-3">{tempF(x.avg)}</td>
                          <td className="py-2 pr-3">{tempF(x.avgNormal)}</td>
                          <td className="py-2 pr-3">{dep !== null ? `${dep >= 0 ? '+' : '−'}${Math.abs(dep).toFixed(1)}°F` : '—'}</td>
                          <td className="py-2 pr-3">{inch(x.pcpn)}</td>
                          <td className="py-2">{inch(x.pcpnNormal)}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-muted">Average is the mean of each day’s high and low. A partial month’s normal is the whole month’s, so its rain will look low until the month ends.</p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the comparison</h2>
        <p className="mt-3">
          A degree or two above normal for a whole month is a big swing; single days vary far more. Normals are the 1991–2020 averages, so as the climate warms, more
          months land on the warm side. Rain is patchier than temperature, and one storm can make a month look very wet.
        </p>
        <p className="mt-3">
          The ranking compares the same months in every year the station has complete, so a year so far is measured against other years’ January-to-same-month, not
          whole years. Years with more than two days missing in a month are left out. Stations move and cities grow around them, which can nudge old and new years
          apart.
        </p>
        <p className="mt-3">
          See the full normals on <Link to="/climate-normals">climate normals by month</Link> and day-by-day totals on <Link to="/rainfall-totals">rainfall totals</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: NOAA Regional Climate Centers (ACIS), monthly means from daily observations; 1991–2020 normals. Recent data are preliminary.</p>
      </section>
    </div>
  );
}
