import { inNwsCoverage } from '@esi/core';
import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadNearbySnow, loadStationClimate } from '../lib/acis';
import { lastReading, pctOfNormal, tidyAcisName, windowTotal, type WindowTotal } from '../lib/batch3';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { monthLabel, monthTotals, type NearbyGauge } from '../lib/precipTotals';
import { MODEL_STATION, snowRowsFromArchive } from '../lib/rainGlobal';

const dayName = (iso: string) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
const snowIn = (v: number) => (v === 0 ? '0' : v < 0.1 ? 'trace' : v.toFixed(1));
const cm = (v: number) => `${Math.round(v * 2.54)} cm`;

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
  const startIso = start.toISOString().slice(0, 10);
  // Last season too, so this winter can be set beside the last one.
  const lastStart = useMemo(() => new Date(Date.UTC(start.getUTCFullYear() - 1, 6, 1)), [start]);
  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const us = inNwsCoverage(place.lat, place.lon);
        const station = us ? await loadStationClimate(place.lat, place.lon, lastStart, s).catch((e: Error) => (e.name === 'AbortError' ? Promise.reject(e) : null)) : null;
        if (station) {
          const nearby = await loadNearbySnow(place.lat, place.lon, s).catch(() => [] as NearbyGauge[]);
          return { ...station, nearby: nearby.filter((g) => g.uid !== station.station.uid), source: 'station' as const };
        }
        // No US station (or outside the US): ERA5 reanalysis snowfall for this spot, with its own 1991–2020 normals.
        const end = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
        const r = await fetch(
          `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&start_date=1991-01-01&end_date=${end}&daily=snowfall_sum&timezone=auto`,
          { signal: s },
        );
        if (!r.ok) throw new Error(`Snow records unavailable (HTTP ${r.status})`);
        const rows = snowRowsFromArchive(await r.json(), lastStart.toISOString().slice(0, 10));
        return rows ? { station: MODEL_STATION, rows, nearby: [] as NearbyGauge[], source: 'model' as const } : null;
      },
      [place.lat, place.lon, lastStart],
    ),
    3 * 3_600_000,
    'snow totals',
    `${place.lat},${place.lon}`,
  );
  const d = q.data;
  const seasonLabel = `${start.getUTCFullYear()}–${String(start.getUTCFullYear() + 1).slice(2)}`;
  const lastLabel = `${start.getUTCFullYear() - 1}–${String(start.getUTCFullYear()).slice(2)}`;
  const stats = useMemo(() => {
    if (!d) return null;
    const rows = d.rows.filter((r) => r.date >= startIso);
    const prev = d.rows.filter((r) => r.date < startIso);
    const snowRows = rows.filter((r) => r.snow !== null);
    const months = monthTotals(rows, 'snow');
    const firstSnowy = months.findIndex((m) => m.total > 0 || (m.normal ?? 0) >= 0.1);
    return {
      reportsSnow: snowRows.length > rows.length * 0.5,
      depth: lastReading(rows, 'snwd'),
      season: windowTotal(rows, 'snow', 'all'),
      // The whole of last season, only if the record covers it from 1 July.
      lastSeason: prev.length >= 360 && prev[0]!.date.endsWith('-07-01') ? windowTotal(prev, 'snow', 'all') : null,
      latest: lastReading(rows, 'snow'),
      w3: windowTotal(rows, 'snow', 3),
      w7: windowTotal(rows, 'snow', 7),
      w30: windowTotal(rows, 'snow', 30),
      biggest: [...snowRows].sort((a, b) => b.snow! - a.snow!)[0] ?? null,
      snowDays: rows.filter((r) => (r.snow ?? 0) >= 1).length,
      lastSnow: [...rows].reverse().find((r) => (r.snow ?? 0) >= 0.1) ?? null,
      months: firstSnowy < 0 ? [] : months.slice(firstSnowy),
    };
  }, [d, startIso]);
  const model = d?.source === 'model';

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Snowfall totals' }]}
        title="Snowfall totals and snow depth near me"
        lede="How much snow is on the ground and how much has fallen in the last day, week and month and this winter at the nearest official weather station, month by month against the 1991–2020 normal and beside last winter, with other snow reports nearby, from NOAA’s daily records. Outside the US: reanalysis estimates for your spot."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !d && <LoadingBlock label="Finding the nearest snow report…" />}
      {q.error && !d && <ErrorState title="Snow totals are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && d === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">No snow records for {place.name}: it may be over the sea.</p>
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
              {model
                ? `${stats.season ? snowIn(stats.season.total) : '0'} in (${cm(stats.season?.total ?? 0)}) of snow this season, estimated`
                : stats.depth
                  ? stats.depth.value > 0
                    ? `${stats.depth.value} ${stats.depth.value === 1 ? 'inch' : 'inches'} of snow on the ground`
                    : 'No snow on the ground'
                  : 'Snow on the ground: not reported'}
            </h2>
            {!model && stats.depth && <p className="mt-1 text-sm text-muted">Measured {dayName(stats.depth.date)}.</p>}
            {stats.season && (
              <p className="mt-3 text-lg">
                {model ? (
                  versus(stats.season) ? `That is ${versus(stats.season)} by this date (${seasonLabel}).` : `Season ${seasonLabel}.`
                ) : (
                  <>
                    <strong>{snowIn(stats.season.total)} in</strong> has fallen this season ({seasonLabel}){versus(stats.season) ? `, ${versus(stats.season)} by this date` : ''}.
                  </>
                )}
              </p>
            )}
            <p className="mt-2 text-sm text-muted">
              {model
                ? `No snow observer reports here, so these are reanalysis estimates (ERA5) for ${place.name}, up to ${stats.latest ? dayName(stats.latest.date) : 'a few days ago'}.`
                : `${tidyAcisName(d.station.name)}, ${Math.round(d.station.km * 0.621371)} miles from ${place.name}.`}
            </p>
          </section>

          <section aria-labelledby="win-heading" className="mt-10 max-w-2xl">
            <h2 id="win-heading" className="text-2xl">
              Snowfall
            </h2>
            <ul className="mt-3 list-none p-0">
              {(
                [
                  [stats.latest ? `Latest day (${dayName(stats.latest.date)})` : 'Latest day', stats.latest && { total: stats.latest.value, normal: null, reported: 1, days: 1 }],
                  ['Last 3 days', stats.w3],
                  ['Last 7 days', stats.w7],
                  ['Last 30 days', stats.w30],
                  [`Season so far (since July 1)`, stats.season],
                  ...(stats.lastSeason ? [[`All of last season (${lastLabel})`, stats.lastSeason]] : []),
                ] as [string, WindowTotal | null][]
              ).map(([label, t]) => (
                <li key={label} className="flex flex-wrap justify-between gap-2 border-t border-border py-2">
                  <span>{label}</span>
                  <span className="tabular-nums">
                    <strong>{t ? snowIn(t.total) : '—'} in</strong>
                    {t && t.reported < t.days ? '*' : ''}
                    {t?.normal != null && <span className="text-muted"> (normal {t.normal.toFixed(1)})</span>}
                  </span>
                </li>
              ))}
            </ul>
            {[stats.w3, stats.w7, stats.w30, stats.season, stats.lastSeason].some((t) => t && t.reported < t.days) && (
              <p className="mt-2 text-sm text-muted">* Some days were not reported in this period, so the total may be low.</p>
            )}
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

          {stats.months.length > 0 && (
            <section aria-labelledby="months-heading" className="mt-10">
              <h2 id="months-heading" className="text-2xl">
                This season month by month
              </h2>
              <p className="mt-2 max-w-prose text-muted">From the first month that usually brings snow. This month runs to the latest report.</p>
              <table className="mt-3 w-full max-w-2xl border-collapse text-left">
                <thead>
                  <tr className="border-b border-border text-sm text-muted">
                    <th scope="col" className="py-2 font-medium">
                      Month
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Snow (in)
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Normal (in)
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Compared with normal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.months.map((m) => (
                    <tr key={m.month} className="border-b border-border">
                      <th scope="row" className="py-2 pr-3 font-normal">
                        {monthLabel(m.month)}
                        {m.reported < m.days ? '*' : ''}
                      </th>
                      <td className="py-2 tabular-nums">{snowIn(m.total)}</td>
                      <td className="py-2 tabular-nums">{m.normal != null ? m.normal.toFixed(1) : '—'}</td>
                      <td className="py-2">{versus(m) || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {d.nearby.length > 0 && (
            <section aria-labelledby="near-heading" className="mt-10">
              <h2 id="near-heading" className="text-2xl">
                Other snow reports nearby
              </h2>
              <p className="mt-2 max-w-prose text-muted">
                Observers and stations within about 25 miles that measured new snow on most days this week; each week ends on that station’s latest report.
              </p>
              <table className="mt-3 w-full max-w-3xl border-collapse text-left">
                <thead>
                  <tr className="border-b border-border text-sm text-muted">
                    <th scope="col" className="py-2 font-medium">
                      Station
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Distance
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      New snow, latest day (in)
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      7 days (in)
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      On the ground (in)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {d.nearby.map((g) => (
                    <tr key={g.uid} className="border-b border-border">
                      <th scope="row" className="py-2 pr-3 font-normal">
                        {g.name}
                      </th>
                      <td className="py-2 pr-3">
                        {Math.max(1, Math.round(g.km * 0.621371))} mi {g.direction}
                      </td>
                      <td className="py-2 pr-3 tabular-nums">
                        {snowIn(g.latest.value)} <span className="text-sm text-muted">({dayName(g.latest.date)})</span>
                      </td>
                      <td className="py-2 pr-3 tabular-nums">
                        {snowIn(g.week)}
                        {g.weekReported < 7 ? '*' : ''}
                      </td>
                      <td className="py-2 tabular-nums">{g.second ? g.second.value : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {d.nearby.some((g) => g.weekReported < 7) && <p className="mt-2 text-sm text-muted">* A day or two missing in that week.</p>}
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About these numbers</h2>
        <p className="mt-3">
          Snowfall is new snow measured each day, usually once in the morning on a white board that is then cleared. Snow depth is everything on the ground,
          old and new, so it shrinks as snow settles and melts. Ten inches of fluffy snow can hold as little water as half an inch of rain.
        </p>
        <p className="mt-3">
          Totals can differ a lot over a few miles, especially near lakes and hills. For rain see <Link to="/rainfall-totals">rainfall totals</Link>, for a map of
          depth across the lower 48 <Link to="/snow-depth">snow depth</Link>, and for the coming days the <Link to="/weather">forecast</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: NOAA Regional Climate Centers (ACIS), daily station observations and 1991–2020 normals. Recent days are preliminary. Outside the US (and where no
          observer reports): ERA5 reanalysis from the Copernicus Climate Change Service via Open-Meteo (CC BY 4.0). It runs about five days behind, works out snow
          from the model’s snow water at a fixed ratio, and over a grid about 25 km (15 miles) wide, so it misses lake-effect bands and usually reads low in the
          mountains. It gives no snow depth.
        </p>
      </section>
    </div>
  );
}
