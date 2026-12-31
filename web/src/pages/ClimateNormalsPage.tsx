import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadLongRecordStation, loadMonthly } from '../lib/acis';
import { tidyAcisName } from '../lib/batch3';
import { parseMonthly, type MonthClimate } from '../lib/batch6';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { annualFromMonths, era5MonthlyNormals } from '../lib/era5Normals';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

type Source = { kind: 'station'; name: string; miles: number } | { kind: 'era5' };

/** ERA5 averages for 1991-2020 at the place, for anywhere without a US station. */
async function loadEra5(lat: number, lon: number, signal: AbortSignal): Promise<MonthClimate[]> {
  let r: Response;
  try {
    r = await fetch(
      `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&start_date=1991-01-01&end_date=2020-12-31&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&temperature_unit=fahrenheit&precipitation_unit=inch&timezone=auto`,
      { signal },
    );
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new Error('Could not reach the Open-Meteo weather archive.');
  }
  if (!r.ok) throw new Error(`The Open-Meteo weather archive responded with an error (HTTP ${r.status}).`);
  return era5MonthlyNormals(await r.json());
}

export default function ClimateNormalsPage() {
  usePageTitle('Climate normals by month near me (1991–2020)');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback(
      async (s: AbortSignal): Promise<{ source: Source; months: MonthClimate[] }> => {
        // A US station's official normals first; ACIS errors fall through to the worldwide averages too.
        const st = await loadLongRecordStation(place.lat, place.lon, s).catch((e: Error) => {
          if (e.name === 'AbortError') throw e;
          return null;
        });
        if (st) {
          const months = parseMonthly(await loadMonthly(st.uid, new Date().getUTCFullYear() - 1, s));
          if (months.some((x) => x.highNormal !== null))
            return { source: { kind: 'station', name: tidyAcisName(st.name), miles: Math.round(st.km * 0.621371) }, months };
        }
        return { source: { kind: 'era5' }, months: await loadEra5(place.lat, place.lon, s) };
      },
      [place.lat, place.lon],
    ),
    24 * 3_600_000,
    'climate normals',
    `${place.lat},${place.lon}`,
  );
  const [unitPick, setUnitPick] = useState<'F' | 'C' | null>(null);
  const station = q.data?.source.kind === 'station';
  // Fahrenheit and inches for US stations, Celsius and millimetres elsewhere, unless the reader picks.
  const unit = unitPick ?? (q.data && !station ? 'C' : 'F');
  const metric = unit === 'C';
  const tv = (f: number) => (metric ? ((f - 32) * 5) / 9 : f);
  const deg = (f: number | null, dp = 0) => (f !== null ? `${tv(f).toFixed(dp)}°${unit}` : '—');
  const rainV = (inch: number | null, dpIn = 2) => (inch !== null ? (metric ? Math.round(inch * 25.4).toString() : inch.toFixed(dpIn)) : '—');
  const snowV = (inch: number | null) => (inch !== null ? (metric ? (inch * 2.54).toFixed(0) : inch.toFixed(1)) : '—');
  const rainUnit = metric ? 'mm' : 'in', snowUnit = metric ? 'cm' : 'in';

  const m = q.data?.months ?? [];
  const has = m.some((x) => x.highNormal !== null);
  const yr = annualFromMonths(m);
  const hot = m.reduce<MonthClimate | null>((a, x) => (x.highNormal !== null && (!a || x.highNormal > a.highNormal!) ? x : a), null);
  const cold = m.reduce<MonthClimate | null>((a, x) => (x.lowNormal !== null && (!a || x.lowNormal < a.lowNormal!) ? x : a), null);
  const wet = m.reduce<MonthClimate | null>((a, x) => (x.pcpnNormal !== null && (!a || x.pcpnNormal > a.pcpnNormal!) ? x : a), null);
  const tMax = Math.max(...m.map((x) => x.highNormal ?? -99)), tMin = Math.min(...m.map((x) => x.lowNormal ?? 199));
  const W = 600, H = 200;
  const y = (t: number) => H - ((t - tMin) / Math.max(1, tMax - tMin)) * (H - 20) - 10;
  const where = q.data?.source.kind === 'station' ? q.data.source.name : place.name;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Climate normals' }]}
        title="Climate normals by month"
        lede="The typical high, low, rain and snow for every month: NOAA’s official 1991–2020 normals at the nearest long-running US weather station, and 1991–2020 averages from the ERA5 climate record anywhere else in the world."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Loading the normals…" />}
      {q.error && !q.data && <ErrorState title="Normals are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data && !has && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">No monthly averages could be worked out for {place.name}.</p>
      )}

      {q.data && has && (
        <>
          <section aria-labelledby="sum-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              A year at {where}
            </h2>
            <p className="mt-2">
              {hot && `Warmest month ${MONTHS[hot.month - 1]}, averaging ${deg(hot.highNormal)} by day. `}
              {cold && `Coldest ${MONTHS[cold.month - 1]}, down to ${deg(cold.lowNormal)} at night. `}
              {yr.pcpn !== null && `About ${metric ? Math.round(yr.pcpn * 25.4).toLocaleString('en-US') : yr.pcpn.toFixed(0)} ${rainUnit === 'mm' ? 'millimetres' : 'inches'} of rain and melted snow a year`}
              {yr.pcpn !== null && wet ? `, most in ${MONTHS[wet.month - 1]}` : ''}
              {yr.pcpn !== null && yr.snow !== null && yr.snow >= 1 ? `, and ${snowV(yr.snow)} ${snowUnit === 'cm' ? 'centimetres' : 'inches'} of snow` : ''}
              {yr.pcpn !== null ? '.' : ''}
            </p>
            <p className="mt-2 text-sm text-muted">
              {q.data.source.kind === 'station'
                ? `Official NOAA 1991–2020 normals for this station, ${q.data.source.miles} miles from ${place.name}.`
                : `No US station here, so these are 1991–2020 averages from the ERA5 reanalysis for the grid square (about 10 to 30 km across) around ${place.name}. They are close to station normals in open country and can differ by a few degrees on coasts and mountains.`}
            </p>
          </section>

          <fieldset className="mt-6">
            <legend className="text-sm text-muted">Units</legend>
            <div className="mt-1 flex gap-1.5">
              {(['F', 'C'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={unit === u}
                  onClick={() => setUnitPick(u)}
                  className={`rounded-md border px-2.5 py-1.5 text-sm ${unit === u ? 'border-trace bg-surface-2 font-medium' : 'border-border'}`}
                >
                  {u === 'F' ? '°F and inches' : '°C and millimetres'}
                </button>
              ))}
            </div>
          </fieldset>

          <figure className="mt-6">
            <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full max-w-2xl" role="img" aria-label={`Normal high and low temperature by month, in °${unit}.`}>
              {m.map((x, i) => {
                const cx = 25 + (i * (W - 50)) / 11;
                return x.highNormal !== null && x.lowNormal !== null ? (
                  <g key={x.month}>
                    <line x1={cx} x2={cx} y1={y(x.highNormal)} y2={y(x.lowNormal)} stroke="#e0a63a" strokeWidth="14" strokeLinecap="round" />
                    <text x={cx} y={y(x.highNormal) - 10} textAnchor="middle" className="fill-current text-[12px]">{Math.round(tv(x.highNormal))}°</text>
                    <text x={cx} y={y(x.lowNormal) + 20} textAnchor="middle" className="fill-muted text-[12px]">{Math.round(tv(x.lowNormal))}°</text>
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
                  {['Month', 'High', 'Low', 'Average', `Rain (${rainUnit})`, ...(station ? [`Snow (${snowUnit})`] : [])].map((h) => (
                    <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {m.map((x) => (
                  <tr key={x.month} className="border-t border-border tabular-nums">
                    <th scope="row" className="py-2 pr-3 font-normal">{MONTHS[x.month - 1]}</th>
                    <td className="py-2 pr-3">{deg(x.highNormal)}</td>
                    <td className="py-2 pr-3">{deg(x.lowNormal)}</td>
                    <td className="py-2 pr-3">{deg(x.avgNormal, 1)}</td>
                    <td className="py-2 pr-3">{rainV(x.pcpnNormal)}</td>
                    {station && <td className="py-2">{snowV(x.snowNormal)}</td>}
                  </tr>
                ))}
                <tr className="border-t-2 border-border font-medium tabular-nums">
                  <th scope="row" className="py-2 pr-3">Year</th>
                  <td className="py-2 pr-3">{deg(yr.high)}</td>
                  <td className="py-2 pr-3">{deg(yr.low)}</td>
                  <td className="py-2 pr-3">{deg(yr.avg, 1)}</td>
                  <td className="py-2 pr-3">{rainV(yr.pcpn, 1)}</td>
                  {station && <td className="py-2">{snowV(yr.snow)}</td>}
                </tr>
              </tbody>
            </table>
          </div>
          {!station && <p className="mt-2 text-sm text-muted">Snow is left out here: the model’s snowfall runs far from measured snow in many places.</p>}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What normals are</h2>
        <p className="mt-3">
          Climate normals are 30-year averages, updated every ten years; the current set covers 1991 to 2020. They describe a typical year, not what to expect on any
          given day: real months swing well above and below. Because the climate is warming, recent years tend to run warmer than these normals.
        </p>
        <p className="mt-3">
          In the US, NOAA publishes official normals for thousands of weather stations. Elsewhere, national weather services publish their own for main stations; where
          we have none, this page averages ERA5, a reconstruction of past weather from observations and a weather model, over the same 30 years.
        </p>
        <p className="mt-3">
          See how this year compares on <Link to="/this-year-vs-normal">this year vs normal</Link>, and the extremes on <Link to="/weather-records-today">records for today</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: NOAA 1991–2020 U.S. Climate Normals, via the Regional Climate Centers’ ACIS service; outside the US, ERA5 (Copernicus Climate Change Service) via
          Open-Meteo (CC BY 4.0).
        </p>
      </section>
    </div>
  );
}
