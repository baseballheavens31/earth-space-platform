import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadLongRecordStation, loadMonthly } from '../lib/acis';
import { tidyAcisName } from '../lib/batch3';
import { parseMonthly } from '../lib/batch6';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function ThisYearVsNormalPage() {
  usePageTitle('This year vs normal: temperature and rain near me');
  const nowMs = useNow(12 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const year = now.getUTCFullYear();
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const st = await loadLongRecordStation(place.lat, place.lon, s);
        if (!st) return null;
        return { st, months: parseMonthly(await loadMonthly(st.uid, year, s)) };
      },
      [place.lat, place.lon, year],
    ),
    12 * 3_600_000,
    'this year’s climate',
    `${place.lat},${place.lon},${year}`,
  );
  const m = (q.data?.months ?? []).filter((x) => x.avg !== null && x.avgNormal !== null);
  const warmer = m.filter((x) => x.avg! > x.avgNormal!).length;
  const meanDep = m.length ? m.reduce((a, x) => a + (x.avg! - x.avgNormal!), 0) / m.length : 0;
  const rain = (q.data?.months ?? []).filter((x) => x.pcpn !== null && x.pcpnNormal !== null);
  const rainTot = rain.reduce((a, x) => a + x.pcpn!, 0), rainNorm = rain.reduce((a, x) => a + x.pcpnNormal!, 0);
  const maxDep = Math.max(4, ...m.map((x) => Math.abs(x.avg! - x.avgNormal!)));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'This year vs normal' }]}
        title={`${year} so far vs normal`}
        lede="Month by month, how much warmer or cooler and wetter or drier this year has been at the nearest long-running weather station, compared with the 1991–2020 normals."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Comparing with normal…" />}
      {q.error && !q.data && <ErrorState title="Climate data is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && (q.data === null || (q.data && m.length === 0)) && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">No US station with normals near {place.name}.</p>
      )}

      {q.data && m.length > 0 && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {Math.abs(meanDep) < 0.3 ? 'About normal so far' : `${Math.abs(meanDep).toFixed(1)}°F ${meanDep > 0 ? 'warmer' : 'cooler'} than normal so far`}
            </h2>
            <p className="mt-2">
              {warmer} of {m.length} months ran warmer than normal.
              {rain.length > 0 && rainNorm > 0 ? ` Rain and melted snow: ${rainTot.toFixed(1)} inches, ${Math.round((rainTot / rainNorm) * 100)}% of the normal ${rainNorm.toFixed(1)} for these months.` : ''}
            </p>
            <p className="mt-2 text-sm text-muted">{tidyAcisName(q.data.st.name)}, {Math.round(q.data.st.km * 0.621371)} miles from {place.name}. The current month is partial.</p>
          </section>

          <section aria-labelledby="months-heading" className="mt-10">
            <h2 id="months-heading" className="text-2xl">Month by month</h2>
            <ul className="mt-3 max-w-3xl list-none p-0">
              {(q.data.months).map((x) => {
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
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the comparison</h2>
        <p className="mt-3">
          A degree or two above normal for a whole month is a big swing; single days vary far more. Normals are the 1991–2020 averages, so as the climate warms, more
          months land on the warm side. Rain is patchier than temperature, and one storm can make a month look very wet.
        </p>
        <p className="mt-3">
          See the full normals on <Link to="/climate-normals">climate normals by month</Link> and day-by-day totals on <Link to="/rainfall-totals">rainfall totals</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: NOAA Regional Climate Centers (ACIS), monthly means from daily observations; 1991–2020 normals. Recent data are preliminary.</p>
      </section>
    </div>
  );
}
