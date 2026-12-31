import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fetchKp, fetchKpForecast, gScale, type KpPoint } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { DataFreshness } from '../components/DataFreshness';
import { KpGauge } from '../components/KpGauge';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { SWPC_BASE, SWPC_REFRESH_MS } from '../lib/config';
import { activityWord, forecastPeak, isForecast, kpThirds, latestKp, mergeKp } from '../lib/spaceWeather';
import { byUtcDay, G_ROWS, geomagLat, horizonEdge, KP_AP, kpNeeded, kpToAp, overheadEdge } from '../lib/kIndex';

const SOURCE = 'NOAA Space Weather Prediction Center';
const SLOTS = ['00', '03', '06', '09', '12', '15', '18', '21'];

/** Cell colour by activity: quiet, unsettled, active, then storm levels. Text stays dark enough to read on each. */
function cellStyle(kp: number): { background: string; color: string } {
  const g = gScale(kp).level;
  if (g >= 3) return { background: '#9b1c1c', color: '#ffffff' };
  if (g === 2) return { background: '#c53030', color: '#ffffff' };
  if (g === 1) return { background: '#f2a0a0', color: '#2a0a0a' };
  if (Math.round(kp) === 4) return { background: '#f6d58e', color: '#2b1d00' };
  if (Math.round(kp) === 3) return { background: '#dbe7c9', color: '#1b2a0c' };
  return { background: 'transparent', color: 'inherit' };
}

function Converter() {
  const id = useId();
  const [kp, setKp] = useState(5);
  const row = KP_AP.reduce((a, r) => (Math.abs(r[1] - kp) < Math.abs(a[1] - kp) ? r : a), KP_AP[0]!);
  return (
    <div className="mt-5 max-w-xl rounded-lg border border-border p-4">
      <label htmlFor={id} className="block text-sm text-muted">
        Kp value
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={9}
        step={1 / 3}
        value={kp}
        onChange={(e) => setKp(Number(e.target.value))}
        className="mt-2 w-full"
        aria-valuetext={`Kp ${row[0]}`}
      />
      <p className="mt-3 font-display text-2xl" id="kp-ap-result" aria-live="polite">
        Kp {row[0]} = ap {row[2]}
      </p>
      <p className="mt-1 text-sm text-muted">
        {gScale(kp).level >= 1 ? gScale(kp).label : activityWord(kp).replace(/^./, (c) => c.toUpperCase())}. Overhead aurora reaches about{' '}
        {Math.round(overheadEdge(kp))}° geomagnetic latitude, low on the horizon about {Math.round(horizonEdge(kp))}°.
      </p>
    </div>
  );
}

export default function PlanetaryKIndexPage() {
  usePageTitle('Planetary K-index now: Kp today and 3-day forecast');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const { search } = useLocation();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const kp = usePolled(
    useCallback((signal: AbortSignal) => fetchKp({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'the Kp index',
  );
  const fc = usePolled(
    useCallback((signal: AbortSignal) => fetchKpForecast({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'the Kp forecast',
  );
  const series = useMemo(() => mergeKp(kp.data?.points ?? null, fc.data?.points ?? null), [kp.data, fc.data]);
  const latest = latestKp(series, nowMs);
  const peak = forecastPeak(series, nowMs);
  const past = useMemo(() => byUtcDay(series.filter((p) => !isForecast(p, nowMs))).slice(-8), [series, nowMs]);
  const ahead = useMemo(() => byUtcDay(series.filter((p) => isForecast(p, nowMs))).slice(0, 4), [series, nowMs]);
  const loading = kp.loading && fc.loading;
  const failed = !kp.data && !fc.data && !loading;

  const mlat = mounted ? geomagLat(place.lat, place.lon) : null;
  const need = mlat === null ? null : kpNeeded(mlat);
  const where = mounted ? place.name : null;
  const tz = mounted ? place.tz : 'UTC';
  const local = (iso: string) =>
    new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
  const dayLabel = (d: string) =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(`${d}T12:00:00Z`));

  const verdict = (() => {
    if (!need || !latest || mlat === null) return null;
    const best = Math.max(latest.kp, peak?.kp ?? 0);
    if (need.horizon === null) return `Aurora almost never reaches ${Math.abs(mlat).toFixed(0)}° geomagnetic latitude; only the rarest extreme storms have done it.`;
    if (latest.kp >= (need.overhead ?? 99)) return 'Kp is high enough right now for aurora overhead, if it is dark and clear.';
    if (latest.kp >= need.horizon) return 'Kp is high enough right now for aurora low on the poleward horizon, if it is dark and clear.';
    if (best >= need.horizon && peak) return `Not right now, but NOAA's forecast reaches Kp ${kpThirds(peak.kp)} around ${local(peak.time)}, enough for aurora low on the horizon.`;
    return `Not in the next three days: the forecast peaks at Kp ${kpThirds(best)}, and you need about ${need.horizon}.`;
  })();

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Space weather', to: '/aurora-forecast' }, { label: 'Planetary K-index' }]}
        title="Planetary K-index (Kp) now"
        lede="The latest Kp from NOAA, today’s eight 3-hour values, the 3-day forecast, and the Kp you need to see the aurora where you are."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="now-heading" className="text-sm font-medium text-muted">
          Planetary K-index right now
        </h2>
        {loading && <LoadingBlock label="Loading the K-index from NOAA…" />}
        {failed && (
          <ErrorState
            title="The K-index is unavailable"
            message={(kp.error ?? fc.error)?.message ?? 'Unknown error.'}
            onRetry={() => {
              kp.refresh();
              fc.refresh();
            }}
          />
        )}
        {latest && (
          <div className="mt-2 flex flex-wrap items-center gap-8">
            <div className="text-text">
              <KpGauge kp={latest.kp} size={150} />
            </div>
            <div className="max-w-xl">
              <p className="font-display text-4xl" id="kp-now">
                Kp {kpThirds(latest.kp)}
              </p>
              <p className="mt-1 text-lg">
                {gScale(latest.kp).level >= 1 ? gScale(latest.kp).label : `Earth’s magnetic field is ${activityWord(latest.kp)}`} · ap{' '}
                {kpToAp(latest.kp)}
              </p>
              <p className="mt-2 text-muted">
                For the 3 hours from {latest.time.slice(11, 16)} UTC ({local(latest.time)} your time),{' '}
                {latest.kind === 'observed' ? 'observed' : 'NOAA’s running estimate'}.
                {peak && ` Forecast peak in the next three days: Kp ${kpThirds(peak.kp)}${gScale(peak.kp).level >= 1 ? ` (${gScale(peak.kp).label})` : ''}, around ${local(peak.time)}.`}
              </p>
            </div>
          </div>
        )}
        {(kp.data ?? fc.data) && (
          <div className="mt-4">
            <DataFreshness
              fetchedAt={(kp.data ?? fc.data)!.fetchedAt}
              generatedAt={null}
              sourceName={SOURCE}
              refreshing={kp.refreshing || fc.refreshing}
              onRefresh={() => {
                kp.refresh();
                fc.refresh();
              }}
            />
          </div>
        )}
      </section>

      <section aria-labelledby="need-heading" className="mt-12">
        <h2 id="need-heading" className="text-3xl">
          What Kp do you need to see the aurora{where ? ` from ${where}` : ''}?
        </h2>
        {mlat === null || !need ? (
          <p className="mt-3 text-muted">Choose a place above to work out the Kp you need.</p>
        ) : (
          <div className="mt-4 grid max-w-4xl gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted">Geomagnetic latitude</p>
              <p className="font-display text-3xl" id="mag-lat">
                {Math.abs(mlat).toFixed(1)}° {mlat >= 0 ? 'N' : 'S'}
              </p>
              <p className="mt-1 text-sm text-muted">Geographic {Math.abs(place.lat).toFixed(1)}° {place.lat >= 0 ? 'N' : 'S'}</p>
            </div>
            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted">Low on the horizon</p>
              <p className="font-display text-3xl" id="kp-horizon">
                {need.horizon === null ? 'Above Kp 9' : `Kp ${need.horizon}`}
              </p>
              <p className="mt-1 text-sm text-muted">Look {mlat >= 0 ? 'north' : 'south'}, away from lights</p>
            </div>
            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted">Overhead</p>
              <p className="font-display text-3xl" id="kp-overhead">
                {need.overhead === null ? 'Above Kp 9' : `Kp ${need.overhead}`}
              </p>
              <p className="mt-1 text-sm text-muted">{need.overhead !== null && need.overhead >= 5 ? `A ${gScale(need.overhead).label}` : 'Common on active nights'}</p>
            </div>
          </div>
        )}
        {verdict && (
          <p className="mt-4 max-w-3xl text-lg" id="kp-verdict">
            {verdict}
          </p>
        )}
        <p className="mt-3 max-w-3xl text-sm text-muted">
          A rule of thumb: the aurora’s edge moves about 2° of geomagnetic latitude towards the equator for each step of Kp. Real storms
          vary, and cameras pick up aurora a little further away than eyes. For tonight’s map see{' '}
          <Link to={`/aurora-forecast${search}`}>the aurora forecast</Link>, or get a message when it is
          likely with <Link to="/alerts">aurora alerts</Link>.
        </p>
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past-heading" className="mt-14">
          <h2 id="past-heading" className="text-3xl">
            Kp by 3-hour period, last {past.length} days
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            Each Kp covers three hours, starting at the UTC time shown. Coloured cells are unsettled (3), active (4) and storm levels (5 and
            up). Daily ap is the average of the day’s eight values converted to ap.
          </p>
          <div className="mt-4 overflow-x-auto" role="region" aria-label="Kp table by day, scrollable" tabIndex={0}>
            <table className="w-full min-w-[640px] border-collapse text-left text-sm tabular-nums" id="kp-history">
              <caption className="sr-only">Planetary K-index by UTC day and 3-hour period</caption>
              <thead>
                <tr className="border-b border-border text-muted">
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Day (UTC)
                  </th>
                  {SLOTS.map((s) => (
                    <th key={s} scope="col" className="px-1 py-2 text-center font-normal">
                      {s}
                    </th>
                  ))}
                  <th scope="col" className="px-2 py-2 font-normal">
                    Max
                  </th>
                  <th scope="col" className="px-2 py-2 font-normal">
                    Daily ap
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...past].reverse().map((d) => (
                  <tr key={d.day} className="border-b border-border/60">
                    <th scope="row" className="py-1.5 pr-3 text-left font-medium">
                      {dayLabel(d.day)}
                    </th>
                    {SLOTS.map((s) => {
                      const v = d.values.find((p) => p.time.slice(11, 13) === s);
                      return (
                        <td key={s} className="px-1 py-1.5 text-center" style={v ? cellStyle(v.kp) : undefined}>
                          {v ? kpThirds(v.kp) : '–'}
                        </td>
                      );
                    })}
                    <td className="px-2 py-1.5 font-medium">{kpThirds(d.max)}</td>
                    <td className="px-2 py-1.5">{d.ap ?? '…'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {ahead.length > 0 && (
        <section aria-labelledby="fc-heading" className="mt-14">
          <h2 id="fc-heading" className="text-3xl">
            Kp forecast, next three days
          </h2>
          <p className="mt-2 max-w-3xl text-muted">NOAA’s official 3-day prediction, by 3-hour period in UTC. Forecasts more than a day ahead are often off by a step or two.</p>
          <div className="mt-4 overflow-x-auto" role="region" aria-label="Kp forecast table, scrollable" tabIndex={0}>
            <table className="w-full min-w-[600px] border-collapse text-left text-sm tabular-nums" id="kp-forecast">
              <caption className="sr-only">Forecast planetary K-index by UTC day and 3-hour period</caption>
              <thead>
                <tr className="border-b border-border text-muted">
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Day (UTC)
                  </th>
                  {SLOTS.map((s) => (
                    <th key={s} scope="col" className="px-1 py-2 text-center font-normal">
                      {s}
                    </th>
                  ))}
                  <th scope="col" className="px-2 py-2 font-normal">
                    Max
                  </th>
                </tr>
              </thead>
              <tbody>
                {ahead.map((d) => (
                  <tr key={d.day} className="border-b border-border/60">
                    <th scope="row" className="py-1.5 pr-3 text-left font-medium">
                      {dayLabel(d.day)}
                    </th>
                    {SLOTS.map((s) => {
                      const v: KpPoint | undefined = d.values.find((p) => p.time.slice(11, 13) === s);
                      return (
                        <td key={s} className="px-1 py-1.5 text-center" style={v ? cellStyle(v.kp) : undefined}>
                          {v ? kpThirds(v.kp) : ''}
                        </td>
                      );
                    })}
                    <td className="px-2 py-1.5 font-medium">{kpThirds(d.max)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="scale-heading" className="mt-14">
        <h2 id="scale-heading" className="text-3xl">
          The Kp scale from 0 to 9
        </h2>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="Kp scale table, scrollable" tabIndex={0}>
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <caption className="sr-only">What each Kp value means</caption>
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-3 font-normal">Kp</th>
                <th scope="col" className="py-2 pr-3 font-normal">Activity</th>
                <th scope="col" className="py-2 pr-3 font-normal">ap</th>
                <th scope="col" className="py-2 pr-3 font-normal">Aurora overhead to about</th>
                <th scope="col" className="py-2 font-normal">On the horizon to about</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {Array.from({ length: 10 }, (_, k) => (
                <tr key={k} className="border-b border-border/60">
                  <th scope="row" className="py-1.5 pr-3 text-left font-medium" style={cellStyle(k)}>
                    {k}
                  </th>
                  <td className="py-1.5 pr-3">{gScale(k).level >= 1 ? gScale(k).label : k === 4 ? 'Active' : k === 3 ? 'Unsettled' : 'Quiet'}</td>
                  <td className="py-1.5 pr-3">{kpToAp(k)}</td>
                  <td className="py-1.5 pr-3">{overheadEdge(k).toFixed(0)}° geomagnetic</td>
                  <td className="py-1.5">{horizonEdge(k).toFixed(0)}° geomagnetic</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="g-heading" className="mt-14">
        <h2 id="g-heading" className="text-3xl">
          Geomagnetic storms: the G scale
        </h2>
        <p className="mt-2 max-w-3xl text-muted">NOAA turns Kp 5 and above into storm levels G1 to G5. How often each happens is NOAA’s figure for an average 11-year solar cycle; places are for North America.</p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="G scale table, scrollable" tabIndex={0}>
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">NOAA geomagnetic storm scale</caption>
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-3 font-normal">Level</th>
                <th scope="col" className="py-2 pr-3 font-normal">Kp</th>
                <th scope="col" className="py-2 pr-3 font-normal">How often per cycle</th>
                <th scope="col" className="py-2 font-normal">Typical effects and aurora reach</th>
              </tr>
            </thead>
            <tbody>
              {G_ROWS.map((r) => (
                <tr key={r.g} className="border-b border-border/60 align-top">
                  <th scope="row" className="py-2 pr-3 text-left font-medium">
                    {r.g} {r.name}
                  </th>
                  <td className="py-2 pr-3 tabular-nums">{r.kp}</td>
                  <td className="py-2 pr-3">{r.perCycle}</td>
                  <td className="py-2">{r.effects}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="ap-heading" className="mt-14">
        <h2 id="ap-heading" className="text-3xl">
          Kp to ap converter
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Kp is a quasi-logarithmic scale written in thirds (5- is 4.67, 5o is 5, 5+ is 5.33). The ap index puts the same activity on a
          linear scale, so it can be averaged; scientists use it for daily and yearly figures.
        </p>
        <Converter />
      </section>

      <section aria-labelledby="what-heading" className="mt-14 max-w-prose">
        <h2 id="what-heading" className="text-3xl">
          What the planetary K-index measures
        </h2>
        <p className="mt-3">
          Magnetometers at observatories record how much Earth’s magnetic field wobbles. Each station turns its largest swing in three hours
          into a local K from 0 to 9. Averaging stations spread around the world gives the planetary index, Kp, a single number for how
          disturbed the whole field is.
        </p>
        <p className="mt-3">
          The official, final Kp comes from the GFZ German Research Centre for Geosciences in Potsdam, from 13 observatories, and is
          published after the fact. NOAA’s values on this page are a real-time estimate from a smaller set of stations, updated every few
          minutes and then every three hours, which is what aurora watchers and power-grid operators use on the night.
        </p>
        <p className="mt-3">
          High Kp comes from bursts of solar wind hitting the magnetic field: coronal mass ejections and fast streams from coronal holes.
          Follow the Sun’s side of the story on <Link to="/aurora-forecast">space weather now</Link>, where we are in{' '}
          <Link to="/solar-cycle">the solar cycle</Link>, and how the field itself works on <Link to="/magnetic-declination">Earth’s magnetic field</Link>.
        </p>
      </section>

      <section aria-labelledby="faq-heading" className="mt-14 max-w-prose">
        <h2 id="faq-heading" className="text-3xl">
          Questions about Kp
        </h2>
        <h3 className="mt-5 text-xl">Is a higher Kp always better for aurora?</h3>
        <p className="mt-1">
          It brings the aurora further from the poles, but the sky also has to be dark and clear, and the Moon and city lights wash out faint
          displays. At high latitudes, Kp 2 or 3 is often enough.
        </p>
        <h3 className="mt-5 text-xl">Why does the current value change?</h3>
        <p className="mt-1">
          The newest 3-hour value is an estimate while the period is still running, so it can move up or down until the period ends.
        </p>
        <h3 className="mt-5 text-xl">What was the highest Kp ever?</h3>
        <p className="mt-1">
          Kp tops out at 9o. It has been reached a handful of times since the index began in 1932, including the storms of March 1989,
          October 2003 and May 2024.
        </p>
      </section>
    </div>
  );
}
