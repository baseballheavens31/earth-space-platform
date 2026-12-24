import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadLongRecordStation, loadSameDay } from '../lib/acis';
import { acisNum, tidyAcisName } from '../lib/batch3';
import { extremes, type DayRecord } from '../lib/batch6';

const years = (r: DayRecord | null) => (r ? (r.years.length > 3 ? `${r.years.slice(-3).join(', ')} and ${r.years.length - 3} earlier years` : r.years.join(', ')) : '');

export default function WeatherRecordsTodayPage() {
  usePageTitle('Weather records for today’s date near me');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const md = useMemo(() => {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, month: 'numeric', day: 'numeric' }).formatToParts(now);
    return { m: Number(p.find((x) => x.type === 'month')!.value), d: Number(p.find((x) => x.type === 'day')!.value) };
  }, [now, place.tz]);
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
    return {
      hi: extremes(col(1), 'high'),
      coldHi: extremes(col(1), 'low'),
      lo: extremes(col(2), 'low'),
      warmLo: extremes(col(2), 'high'),
      wet: extremes(col(3), 'high'),
      snow: extremes(col(4), 'high'),
      nHi: last ? acisNum(last[5]) : null,
      nLo: last ? acisNum(last[6]) : null,
      since: firstYear ? String(firstYear[0]).slice(0, 4) : null,
    };
  }, [q.data]);
  const dateLabel = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, md.m - 1, md.d)));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Records for today' }]}
        title="Weather records for today’s date"
        lede="The hottest, coldest, wettest and snowiest this date has ever been at the nearest long-running weather station, and today’s normal high and low, from NOAA’s daily records."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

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
