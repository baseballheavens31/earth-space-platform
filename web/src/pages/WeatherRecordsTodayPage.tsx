import { useCallback, useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadLongRecordStation, loadSameDay } from '../lib/acis';
import { acisNum, tidyAcisName } from '../lib/batch3';
import { extremes, type DayRecord } from '../lib/batch6';
import { dateOdds, daysInMonth, mmdd, parseMonthDay, yearsOnDate } from '../lib/dayRecords';

const years = (r: DayRecord | null) => (r ? (r.years.length > 3 ? `${r.years.slice(-3).join(', ')} and ${r.years.length - 3} earlier years` : r.years.join(', ')) : '');

export default function WeatherRecordsTodayPage() {
  usePageTitle('Weather records for today’s date near me');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const today = useMemo(() => {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, month: 'numeric', day: 'numeric' }).formatToParts(now);
    return { m: Number(p.find((x) => x.type === 'month')!.value), d: Number(p.find((x) => x.type === 'day')!.value) };
  }, [now, place.tz]);
  // Another date from the address (?d=MM-DD), so a birthday or an anniversary can be looked up and shared.
  const [sp, setSp] = useSearchParams();
  const picked = parseMonthDay(sp.get('d'));
  const chosen = picked && (picked.m !== today.m || picked.d !== today.d) ? picked : null;
  const md = chosen ?? today;
  const monthId = useId();
  const dayId = useId();
  const setDate = (m: number | null, d: number | null) => {
    const next = new URLSearchParams(sp);
    if (m && d && (m !== today.m || d !== today.d)) next.set('d', mmdd(m, d));
    else next.delete('d');
    setSp(next, { replace: true });
  };
  const monthNames = useMemo(() => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, i, 15)))), []);
  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const st = await loadLongRecordStation(place.lat, place.lon, s);
        if (!st) return null;
        const rows = await loadSameDay(st.uid, md.m, md.d, s);
        return { st, rows };
      },
      [place.lat, place.lon, md.m, md.d],
    ),
    12 * 3_600_000,
    'climate records',
    `${place.lat},${place.lon},${md.m}-${md.d}`,
  );
  const stats = useMemo(() => {
    if (!q.data) return null;
    const col = (i: number) => q.data!.rows.map((r) => [String(r[0]), acisNum(r[i], 0)] as [string, number | null]);
    const thisYear = String(new Date().getUTCFullYear());
    const last = q.data.rows.find((r) => String(r[0]).startsWith(thisYear));
    const firstYear = q.data.rows.find((r) => acisNum(r[1]) !== null);
    const odds = dateOdds(yearsOnDate(q.data.rows));
    return {
      odds,
      hi: extremes(col(1), 'high'),
      coldHi: extremes(col(1), 'low'),
      lo: extremes(col(2), 'low'),
      warmLo: extremes(col(2), 'high'),
      wet: extremes(col(3), 'high'),
      snow: extremes(col(4), 'high'),
      nHi: last ? acisNum(last[5]) : null,
      nLo: last ? acisNum(last[6]) : null,
      since: firstYear ? String(firstYear[0]).slice(0, 4) : null,
      years: yearsOnDate(q.data.rows),
    };
  }, [q.data]);
  const dateLabel = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, md.m - 1, md.d)));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Records for today' }]}
        title={chosen ? `Weather records for ${dateLabel}` : 'Weather records for today’s date'}
        lede="The hottest, coldest, wettest and snowiest today’s date (or any date you pick) has ever been at the nearest long-running weather station, how often it brings rain, snow or frost, the last ten years, and the normal high and low, from NOAA’s daily records."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label htmlFor={monthId} className="flex flex-col text-sm">
          Month
          <select
            id={monthId}
            value={md.m}
            onChange={(e) => {
              const m = Number(e.target.value);
              setDate(m, Math.min(md.d, daysInMonth(m)));
            }}
            className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base"
          >
            {monthNames.map((n, i) => (
              <option key={n} value={i + 1}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor={dayId} className="flex flex-col text-sm">
          Day
          <select id={dayId} value={md.d} onChange={(e) => setDate(md.m, Number(e.target.value))} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base">
            {Array.from({ length: md.m === 2 && md.d === 29 ? 29 : daysInMonth(md.m) }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
        {chosen && (
          <button type="button" onClick={() => setDate(null, null)} className="rounded-lg border border-border px-3 py-2">
            Back to today
          </button>
        )}
      </div>

      {q.loading && !q.data && <LoadingBlock label="Looking up the record books…" />}
      {q.error && !q.data && <ErrorState title="Records are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">No long-running US weather station near {place.name}. These records cover the United States.</p>
      )}

      {q.data && stats && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {dateLabel} at {tidyAcisName(q.data.st.name)}
            </h2>
            <p className="mt-2">
              {stats.nHi !== null && stats.nLo !== null ? `Normal high ${Math.round(stats.nHi)}°F, normal low ${Math.round(stats.nLo)}°F. ` : ''}
              Records since {stats.since ?? q.data.st.since}; the station is {Math.round(q.data.st.km * 0.621371)} miles from {place.name}.
            </p>
          </section>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ['Record high', stats.hi, '°F'],
                ['Record low', stats.lo, '°F'],
                ['Warmest low', stats.warmLo, '°F'],
                ['Coldest high', stats.coldHi, '°F'],
                ['Most rain', stats.wet, ' in'],
                ['Most snow', stats.snow, ' in'],
              ] as [string, DayRecord | null, string][]
            ).map(([label, r, unit]) => (
              <div key={label} className="rounded-2xl border border-border bg-surface px-5 py-4">
                <h3 className="text-sm text-muted">{label}</h3>
                <p className="mt-1 font-display text-3xl tabular-nums">
                  {!r ? '—' : unit === '°F' ? `${Math.round(r.value)}°F` : r.value === 0 ? 'None' : `${r.value.toFixed(label === 'Most snow' ? 1 : 2)} in`}
                </p>
                {r && (unit === '°F' || r.value > 0) && <p className="text-sm">{years(r)}</p>}
                {r && unit !== '°F' && r.value === 0 && <p className="text-sm">Never measurable on this date</p>}
              </div>
            ))}
          </div>

          <section aria-labelledby="odds-heading" className="mt-10 max-w-prose">
            <h2 id="odds-heading" className="text-2xl">
              How often {dateLabel} brings rain, snow, heat or frost
            </h2>
            <ul className="mt-3 list-disc pl-5">
              {stats.odds.rainYears > 0 && (
                <li>
                  Rain or melted snow (0.01 in or more) in {stats.odds.wet} of {stats.odds.rainYears} years ({Math.round((stats.odds.wet / stats.odds.rainYears) * 100)}%)
                </li>
              )}
              {stats.odds.snowYears > 0 && (
                <li>
                  Snow (0.1 in or more) in {stats.odds.snowy} of {stats.odds.snowYears} years ({Math.round((stats.odds.snowy / stats.odds.snowYears) * 100)}%)
                </li>
              )}
              {stats.odds.tempYears > 0 && (
                <li>
                  A low at or below freezing (32°F) in {stats.odds.freezing} of {stats.odds.tempYears} years ({Math.round((stats.odds.freezing / stats.odds.tempYears) * 100)}%), a high of
                  90°F or more in {stats.odds.hot} ({Math.round((stats.odds.hot / stats.odds.tempYears) * 100)}%)
                </li>
              )}
            </ul>
            <p className="mt-2 text-sm text-muted">Shares of the years this station reported on this date, not a forecast.</p>
          </section>

          {stats.years.length > 0 && (
            <section aria-labelledby="recent-heading" className="mt-10">
              <h2 id="recent-heading" className="text-2xl">
                {dateLabel} in recent years
              </h2>
              <table className="mt-3 w-full max-w-2xl border-collapse text-left">
                <thead>
                  <tr className="border-b border-border text-sm text-muted">
                    <th scope="col" className="py-2 font-medium">
                      Year
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      High
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Low
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Rain (in)
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Snow (in)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.years
                    .slice(-10)
                    .reverse()
                    .map((y) => (
                      <tr key={y.year} className="border-b border-border tabular-nums">
                        <th scope="row" className="py-2 pr-3 font-normal">
                          {y.year}
                        </th>
                        <td className="py-2">{y.hi === null ? '—' : `${Math.round(y.hi)}°F${stats.hi?.years.includes(y.year) ? ' (record)' : ''}`}</td>
                        <td className="py-2">{y.lo === null ? '—' : `${Math.round(y.lo)}°F${stats.lo?.years.includes(y.year) ? ' (record)' : ''}`}</td>
                        <td className="py-2">{y.pcpn === null ? '—' : y.pcpn.toFixed(2)}</td>
                        <td className="py-2">{y.snow === null ? '—' : y.snow.toFixed(1)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
              <p className="mt-2 text-sm text-muted">Traces count as 0. A dash means the station did not report.</p>
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About the records</h2>
        <p className="mt-3">
          Records here are for this calendar date only, at one station, back to when its daily record begins. Official city records sometimes combine several sites
          over the years, so a TV forecast may quote a slightly different number. Today’s readings are added the next morning.
        </p>
        <p className="mt-3">
          For the month-by-month picture see <Link to="/climate-normals">climate normals</Link> and <Link to="/this-year-vs-normal">this year vs normal</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: NOAA Regional Climate Centers (ACIS), daily station observations and 1991–2020 normals. The station is the longest-running one within about 25 miles that is reporting now.</p>
      </section>
    </div>
  );
}
