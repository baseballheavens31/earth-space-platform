import { inNwsCoverage } from '@esi/core';
import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadStationClimate } from '../lib/acis';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { MODEL_STATION, rainRowsFromArchive } from '../lib/rainGlobal';
import { lastReading, pctOfNormal, tidyAcisName, windowTotal, type DailyClimate, type WindowTotal } from '../lib/batch3';
import { fullYearTotal, monthLabel, monthTotals, type NearbyGauge } from '../lib/precipTotals';

const inch = (v: number) => (v === 0 ? '0' : v < 0.01 ? 'trace' : v.toFixed(2));
const dayName = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T12:00:00Z`),
  );

function versus(t: WindowTotal | null): string {
  const p = pctOfNormal(t);
  if (p === null || !t || t.normal === null) return '';
  const diff = t.total - t.normal;
  if (Math.abs(diff) < 0.05) return 'about normal';
  return `${Math.abs(diff).toFixed(2)} in ${diff > 0 ? 'above' : 'below'} normal (${p}%)`;
}

function Bars({ rows }: { rows: DailyClimate[] }) {
  const last = rows.slice(-30);
  const max = Math.max(0.25, ...last.map((r) => r.pcpn ?? 0));
  const W = 600,
    H = 140,
    bw = W / last.length;
  return (
    <figure className="mt-4 max-w-2xl">
      <svg viewBox={`0 0 ${W} ${H + 20}`} className="w-full" role="img" aria-label="Daily rain and melted snow over the last 30 days.">
        {last.map((r, i) => {
          const h = r.pcpn === null ? 0 : (r.pcpn / max) * H;
          return (
            <g key={r.date}>
              <rect x={i * bw + 1} y={H - h} width={bw - 2} height={h} fill="#1f6fb2">
                <title>{`${dayName(r.date)}: ${r.pcpn === null ? 'no report' : `${inch(r.pcpn)} in`}`}</title>
              </rect>
              {r.pcpn === null && <rect x={i * bw + 1} y={H - 3} width={bw - 2} height={3} className="fill-border" />}
            </g>
          );
        })}
        <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" />
        <text x="0" y={H + 16} className="fill-muted text-[12px]">
          {dayName(last[0]!.date)}
        </text>
        <text x={W} y={H + 16} textAnchor="end" className="fill-muted text-[12px]">
          {dayName(last[last.length - 1]!.date)}
        </text>
      </svg>
      <figcaption className="text-sm text-muted">
        Each bar is one day’s rain and melted snow; the tallest is {max.toFixed(2)} in. Grey ticks are days with no report.
      </figcaption>
    </figure>
  );
}

export default function RainfallTotalsPage() {
  usePageTitle('Rainfall totals near me');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const t = new Date();
        // From 1 January last year: this year so far, all of last year, and twelve months back in any month.
        const from = new Date(Date.UTC(t.getUTCFullYear() - 1, 0, 1));
        const station = inNwsCoverage(place.lat, place.lon) ? await loadStationClimate(place.lat, place.lon, from, s).catch(() => null) : null;
        if (station) return { ...station, source: 'station' as const };
        // No US station (or outside the US): ERA5 reanalysis for this spot, with its own 1991–2020 daily normals.
        const end = new Date(t.getTime() - 86_400_000).toISOString().slice(0, 10);
        const r = await fetch(
          `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&start_date=1991-01-01&end_date=${end}&daily=precipitation_sum&precipitation_unit=inch&timezone=auto`,
          { signal: s },
        );
        if (!r.ok) throw new Error(`Rain records unavailable (HTTP ${r.status})`);
        const rows = rainRowsFromArchive(await r.json(), from.toISOString().slice(0, 10));
        return rows ? { station: MODEL_STATION, rows, nearby: [] as NearbyGauge[], source: 'model' as const } : null;
      },
      [place.lat, place.lon],
    ),
    3 * 3_600_000,
    'rain totals',
    `${place.lat},${place.lon}`,
  );
  const d = q.data;
  const stats = useMemo(() => {
    if (!d) return null;
    const year = String(new Date().getUTCFullYear());
    const ytdRows = d.rows.filter((r) => r.date.startsWith(year));
    const monthKey = d.rows.length ? d.rows[d.rows.length - 1]!.date.slice(0, 7) : '';
    return {
      last: lastReading(d.rows, 'pcpn'),
      w7: windowTotal(d.rows, 'pcpn', 7),
      w30: windowTotal(d.rows, 'pcpn', 30),
      mtd: windowTotal(
        d.rows.filter((r) => r.date.startsWith(monthKey)),
        'pcpn',
        'all',
      ),
      ytd: windowTotal(ytdRows, 'pcpn', 'all'),
      lastYear: fullYearTotal(d.rows, 'pcpn', Number(year) - 1),
      months: monthTotals(d.rows, 'pcpn').slice(-12).reverse(),
      wettest: d.rows.filter((r) => r.date.startsWith(year) && r.pcpn !== null).sort((a, b) => b.pcpn! - a.pcpn!)[0] ?? null,
      year,
    };
  }, [d]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Rainfall totals' }]}
        title="Rainfall totals near me"
        lede="How much rain fell at the nearest official weather station (or, outside the US, in reanalysis data for your spot): yesterday, the last week and month, this year so far and all of last year, each against the 1991–2020 normal, month by month, with other gauges nearby, from NOAA’s daily station records."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !d && <LoadingBlock label="Finding the nearest rain gauge…" />}
      {q.error && !d && <ErrorState title="Rain totals are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && d === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">
          No rain records for {place.name}: it may be over the sea.
        </p>
      )}

      {d && stats && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {stats.ytd ? `${stats.ytd.total.toFixed(2)} inches so far in ${stats.year}` : 'Rain totals'}
            </h2>
            {stats.ytd && versus(stats.ytd) && <p className="mt-1 text-lg">{versus(stats.ytd)} for the date.</p>}
            <p className="mt-2 text-sm text-muted">
              {d.source === 'model'
                ? `No rain gauge reports here, so these are reanalysis estimates (ERA5) for ${place.name}`
                : `${tidyAcisName(d.station.name)}, ${Math.round(d.station.km * 0.621371)} miles from ${place.name}`}
              {stats.last && `. Latest report: ${dayName(stats.last.date)}`}.
            </p>
          </section>

          <section aria-labelledby="win-heading" className="mt-10">
            <h2 id="win-heading" className="text-2xl">
              Totals
            </h2>
            <table className="mt-3 w-full max-w-2xl border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  <th scope="col" className="py-2 font-medium">
                    Period
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Rain (in)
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
                {(
                  [
                    [
                      stats.last ? `Latest day (${dayName(stats.last.date)})` : 'Latest day',
                      (() => {
                        const t = windowTotal(d.rows, 'pcpn', 1);
                        return t && { ...t, normal: null };
                      })(),
                    ],
                    ['Last 7 days', stats.w7],
                    ['Last 30 days', stats.w30],
                    ['This month so far', stats.mtd],
                    [`${stats.year} so far`, stats.ytd],
                    ...(stats.lastYear ? [[`All of ${stats.lastYear.year}`, stats.lastYear]] : []),
                  ] as [string, WindowTotal | null][]
                ).map(([label, t]) => (
                  <tr key={label} className="border-b border-border">
                    <th scope="row" className="py-2 pr-3 font-normal">
                      {label}
                    </th>
                    <td className="py-2 tabular-nums">
                      {t ? inch(t.total) : '—'}
                      {t && t.reported < t.days ? '*' : ''}
                    </td>
                    <td className="py-2 tabular-nums">{t?.normal != null ? t.normal.toFixed(2) : '—'}</td>
                    <td className="py-2">{versus(t) || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {[stats.w7, stats.w30, stats.mtd, stats.ytd, stats.lastYear].some((t) => t && t.reported < t.days) && (
              <p className="mt-2 text-sm text-muted">* The station missed some days in this period, so the total may be low.</p>
            )}
            {stats.wettest && stats.wettest.pcpn! > 0 && (
              <p className="mt-3">
                Wettest day of {stats.year}: <strong>{stats.wettest.pcpn!.toFixed(2)} in</strong> on {dayName(stats.wettest.date)}.
              </p>
            )}
            <Bars rows={d.rows} />
          </section>

          {stats.months.length > 1 && (
            <section aria-labelledby="months-heading" className="mt-10">
              <h2 id="months-heading" className="text-2xl">
                Month by month
              </h2>
              <p className="mt-2 max-w-prose text-muted">The last twelve months, newest first. This month runs to the latest report.</p>
              <table className="mt-3 w-full max-w-2xl border-collapse text-left">
                <thead>
                  <tr className="border-b border-border text-sm text-muted">
                    <th scope="col" className="py-2 font-medium">
                      Month
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Rain (in)
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Normal (in)
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      % of normal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.months.map((m) => {
                    const p = pctOfNormal(m);
                    return (
                      <tr key={m.month} className="border-b border-border">
                        <th scope="row" className="py-2 pr-3 font-normal">
                          {monthLabel(m.month)}
                          {m.reported < m.days ? '*' : ''}
                        </th>
                        <td className="py-2 tabular-nums">{inch(m.total)}</td>
                        <td className="py-2 tabular-nums">{m.normal != null ? m.normal.toFixed(2) : '—'}</td>
                        <td className="py-2 tabular-nums">{p === null ? '—' : `${p}%`}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {stats.months.some((m) => m.reported < m.days) && <p className="mt-2 text-sm text-muted">* Some days missing from the record.</p>}
            </section>
          )}

          {d.nearby.length > 0 && (
            <section aria-labelledby="gauges-heading" className="mt-10">
              <h2 id="gauges-heading" className="text-2xl">
                Other rain gauges nearby
              </h2>
              <p className="mt-2 max-w-prose text-muted">
                Rain can differ a lot across a few miles. These stations reported on nearly every day this week; each week ends on that station’s latest report.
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
                      Latest day (in)
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      7 days (in)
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
                        {inch(g.latest.value)} <span className="text-sm text-muted">({dayName(g.latest.date)})</span>
                      </td>
                      <td className="py-2 tabular-nums">
                        {inch(g.week)}
                        {g.weekReported < 7 ? '*' : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {d.nearby.some((g) => g.weekReported < 7) && <p className="mt-2 text-sm text-muted">* One day missing in that week.</p>}
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About these totals</h2>
        <p className="mt-3">
          Totals include melted snow and ice, the way official records count precipitation. Many stations read their gauge once a day in the
          morning, so a day’s number can include rain from the evening before. Rain is patchy: a thunderstorm can drop an inch on one side
          of town and nothing on the other.
        </p>
        <p className="mt-3">
          Normals are 1991–2020 averages for the station, added up day by day. For the forecast see <Link to="/weather">weather</Link>, for
          longer dry spells the <Link to="/drought">drought monitor</Link> and <Link to="/drought-outlook">drought outlook</Link>, and for
          snow the <Link to="/snowfall-totals">snowfall totals</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: NOAA Regional Climate Centers (ACIS), daily station observations, recent days preliminary. Where no station reports (and
          outside the US): ERA5 reanalysis from the Copernicus Climate Change Service via Open-Meteo (CC BY 4.0), which runs about five days
          behind and smooths out local downpours.
        </p>
      </section>
    </div>
  );
}
