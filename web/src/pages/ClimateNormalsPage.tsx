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

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function ClimateNormalsPage() {
  usePageTitle('Climate normals by month near me (1991–2020)');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const st = await loadLongRecordStation(place.lat, place.lon, s);
        if (!st) return null;
        return { st, months: parseMonthly(await loadMonthly(st.uid, new Date().getUTCFullYear() - 1, s)) };
      },
      [place.lat, place.lon],
    ),
    24 * 3_600_000,
    'climate normals',
    `${place.lat},${place.lon}`,
  );
  const m = q.data?.months ?? [];
  const has = m.some((x) => x.highNormal !== null);
  const yr = m.reduce((a, x) => a + (x.pcpnNormal ?? 0), 0);
  const snowYr = m.reduce((a, x) => a + (x.snowNormal ?? 0), 0);
  const hot = m.reduce<(typeof m)[number] | null>((a, x) => (x.highNormal !== null && (!a || x.highNormal > a.highNormal!) ? x : a), null);
  const cold = m.reduce<(typeof m)[number] | null>((a, x) => (x.lowNormal !== null && (!a || x.lowNormal < a.lowNormal!) ? x : a), null);
  const tMax = Math.max(...m.map((x) => x.highNormal ?? -99)), tMin = Math.min(...m.map((x) => x.lowNormal ?? 199));
  const W = 600, H = 200;
  const y = (t: number) => H - ((t - tMin) / Math.max(1, tMax - tMin)) * (H - 20) - 10;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Climate normals' }]}
        title="Climate normals by month"
        lede="The typical high, low, rain and snow for every month at the nearest long-running weather station: the official 1991–2020 averages from NOAA."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Loading the normals…" />}
      {q.error && !q.data && <ErrorState title="Normals are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && (q.data === null || (q.data && !has)) && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">No US station with official normals near {place.name}.</p>
      )}

      {q.data && has && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              A year at {tidyAcisName(q.data.st.name)}
            </h2>
            <p className="mt-2">
              {hot && `Warmest month ${MONTHS[hot.month - 1]}, averaging ${Math.round(hot.highNormal!)}°F by day. `}
              {cold && `Coldest ${MONTHS[cold.month - 1]}, down to ${Math.round(cold.lowNormal!)}°F at night. `}
              About {yr.toFixed(0)} inches of rain and melted snow a year{snowYr >= 1 ? `, and ${snowYr.toFixed(0)} inches of snow` : ''}.
            </p>
          </section>

          <figure className="mt-8">
            <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full max-w-2xl" role="img" aria-label="Normal high and low temperature by month.">
              {m.map((x, i) => {
                const cx = 25 + (i * (W - 50)) / 11;
                return x.highNormal !== null && x.lowNormal !== null ? (
                  <g key={x.month}>
                    <line x1={cx} x2={cx} y1={y(x.highNormal)} y2={y(x.lowNormal)} stroke="#e0a63a" strokeWidth="14" strokeLinecap="round" />
                    <text x={cx} y={y(x.highNormal) - 10} textAnchor="middle" className="fill-current text-[12px]">{Math.round(x.highNormal)}°</text>
                    <text x={cx} y={y(x.lowNormal) + 20} textAnchor="middle" className="fill-muted text-[12px]">{Math.round(x.lowNormal)}°</text>
                    <text x={cx} y={H + 20} textAnchor="middle" className="fill-muted text-[12px]">{MONTHS[i]}</text>
                  </g>
                ) : null;
              })}
            </svg>
            <figcaption className="text-sm text-muted">Each bar runs from the normal low to the normal high for the month.</figcaption>
          </figure>

          <div className="mt-8 overflow-x-auto" role="region" aria-label="Normals table, scrolls sideways on small screens" tabIndex={0}>
            <table className="w-full min-w-[34rem] text-left">
              <caption className="sr-only">Monthly normals, 1991 to 2020</caption>
              <thead className="text-sm text-muted">
                <tr>
                  {['Month', 'High', 'Low', 'Average', 'Rain (in)', 'Snow (in)'].map((h) => (
                    <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {m.map((x) => (
                  <tr key={x.month} className="border-t border-border tabular-nums">
                    <th scope="row" className="py-2 pr-3 font-normal">{MONTHS[x.month - 1]}</th>
                    <td className="py-2 pr-3">{x.highNormal !== null ? `${Math.round(x.highNormal)}°F` : '—'}</td>
                    <td className="py-2 pr-3">{x.lowNormal !== null ? `${Math.round(x.lowNormal)}°F` : '—'}</td>
                    <td className="py-2 pr-3">{x.avgNormal !== null ? `${x.avgNormal.toFixed(1)}°F` : '—'}</td>
                    <td className="py-2 pr-3">{x.pcpnNormal !== null ? x.pcpnNormal.toFixed(2) : '—'}</td>
                    <td className="py-2">{x.snowNormal !== null ? x.snowNormal.toFixed(1) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What normals are</h2>
        <p className="mt-3">
          Climate normals are 30-year averages, updated every ten years; the current set covers 1991 to 2020. They describe a typical year, not what to expect on any
          given day: real months swing well above and below. Because the climate is warming, recent years tend to run warmer than these normals.
        </p>
        <p className="mt-3">
          See how this year compares on <Link to="/this-year-vs-normal">this year vs normal</Link>, and the extremes on <Link to="/weather-records-today">records for today</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: NOAA 1991–2020 U.S. Climate Normals, via the Regional Climate Centers’ ACIS service.</p>
      </section>
    </div>
  );
}
