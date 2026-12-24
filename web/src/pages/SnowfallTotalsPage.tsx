import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadStationClimate } from '../lib/acis';
import { lastReading, pctOfNormal, tidyAcisName, windowTotal, type WindowTotal } from '../lib/batch3';

const dayName = (iso: string) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
const snowIn = (v: number) => (v === 0 ? '0' : v < 0.1 ? 'trace' : v.toFixed(1));

/** Snow seasons run July to June, so a winter counts as one season. */
function seasonStart(now: Date): Date {
  const y = now.getUTCMonth() >= 6 ? now.getUTCFullYear() : now.getUTCFullYear() - 1;
  return new Date(Date.UTC(y, 6, 1));
}

function versus(t: WindowTotal | null): string {
  const p = pctOfNormal(t);
  if (p === null || !t || t.normal === null) return '';
  const diff = t.total - t.normal;
  if (Math.abs(diff) < 0.2) return 'about normal';
  return `${Math.abs(diff).toFixed(1)} in ${diff > 0 ? 'more' : 'less'} than normal (${p}%)`;
}

export default function SnowfallTotalsPage() {
  usePageTitle('Snowfall totals and snow depth near me');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const start = useMemo(() => seasonStart(new Date(nowMs)), [nowMs]);
  const q = usePolled(
    useCallback((s: AbortSignal) => loadStationClimate(place.lat, place.lon, start, s), [place.lat, place.lon, start]),
    3 * 3_600_000,
    'snow totals',
    `${place.lat},${place.lon}`,
  );
  const d = q.data;
  const seasonLabel = `${start.getUTCFullYear()}–${String(start.getUTCFullYear() + 1).slice(2)}`;
  const stats = useMemo(() => {
    if (!d) return null;
    const snowRows = d.rows.filter((r) => r.snow !== null);
    return {
      reportsSnow: snowRows.length > d.rows.length * 0.5,
      depth: lastReading(d.rows, 'snwd'),
      season: windowTotal(d.rows, 'snow', 'all'),
      w7: windowTotal(d.rows, 'snow', 7),
      w30: windowTotal(d.rows, 'snow', 30),
      biggest: snowRows.sort((a, b) => b.snow! - a.snow!)[0] ?? null,
      snowDays: d.rows.filter((r) => (r.snow ?? 0) >= 1).length,
      lastSnow: [...d.rows].reverse().find((r) => (r.snow ?? 0) >= 0.1) ?? null,
    };
  }, [d]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Snowfall totals' }]}
        title="Snowfall totals and snow depth near me"
        lede="How much snow is on the ground and how much has fallen this winter at the nearest official weather station, compared with the 1991–2020 normal, from NOAA’s daily records."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !d && <LoadingBlock label="Finding the nearest snow report…" />}
      {q.error && !d && <ErrorState title="Snow totals are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && d === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">
          No reporting weather station near {place.name}. These daily records cover the United States and its territories.
        </p>
      )}

      {d && stats && !stats.reportsSnow && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">
          The nearest station, {tidyAcisName(d.station.name)}, does not measure snow. Try a nearby city.
        </p>
      )}

      {d && stats && stats.reportsSnow && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {stats.depth ? (stats.depth.value > 0 ? `${stats.depth.value} ${stats.depth.value === 1 ? 'inch' : 'inches'} of snow on the ground` : 'No snow on the ground') : 'Snow on the ground: not reported'}
            </h2>
            {stats.depth && <p className="mt-1 text-sm text-muted">Measured {dayName(stats.depth.date)}.</p>}
            {stats.season && (
              <p className="mt-3 text-lg">
                <strong>{snowIn(stats.season.total)} in</strong> has fallen this season ({seasonLabel}){versus(stats.season) ? `, ${versus(stats.season)} by this date` : ''}.
              </p>
            )}
            <p className="mt-2 text-sm text-muted">
              {tidyAcisName(d.station.name)}, {Math.round(d.station.km * 0.621371)} miles from {place.name}.
            </p>
          </section>

          <section aria-labelledby="win-heading" className="mt-10 max-w-2xl">
            <h2 id="win-heading" className="text-2xl">
              Snowfall
            </h2>
            <ul className="mt-3 list-none p-0">
              {(
                [
                  ['Last 7 days', stats.w7],
                  ['Last 30 days', stats.w30],
                  [`Season so far (since July 1)`, stats.season],
                ] as [string, WindowTotal | null][]
              ).map(([label, t]) => (
                <li key={label} className="flex flex-wrap justify-between gap-2 border-t border-border py-2">
                  <span>{label}</span>
                  <span className="tabular-nums">
                    <strong>{t ? snowIn(t.total) : '—'} in</strong>
                    {t?.normal != null && <span className="text-muted"> (normal {t.normal.toFixed(1)})</span>}
                  </span>
                </li>
              ))}
            </ul>
            <ul className="mt-4 list-disc pl-5">
              {stats.biggest && stats.biggest.snow! > 0 && (
                <li>
                  Biggest snow day this season: {snowIn(stats.biggest.snow!)} in on {dayName(stats.biggest.date)}
                </li>
              )}
              <li>Days with an inch or more: {stats.snowDays}</li>
              {stats.lastSnow && <li>Last measurable snow: {dayName(stats.lastSnow.date)}</li>}
            </ul>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About these numbers</h2>
        <p className="mt-3">
          Snowfall is new snow measured each day, usually once in the morning on a white board that is then cleared. Snow depth is everything on the ground,
          old and new, so it shrinks as snow settles and melts. Ten inches of fluffy snow can hold as little water as half an inch of rain.
        </p>
        <p className="mt-3">
          Totals can differ a lot over a few miles, especially near lakes and hills. For rain see <Link to="/rainfall-totals">rainfall totals</Link>, and for the
          coming days the <Link to="/weather">forecast</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: NOAA Regional Climate Centers (ACIS), daily station observations and 1991–2020 normals. Recent days are preliminary.</p>
      </section>
    </div>
  );
}
