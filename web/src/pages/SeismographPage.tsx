import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchUsgsNearby, haversineKm, ProviderError, type EarthquakeEvent } from '@esi/core';
import { demean, mergeMseed, parseMseed, type MseedTrace } from '@esi/core/miniseed';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseStationText, pArrivalMinutes, type SeismicStation } from '../lib/batch2';
import { IRIS_BASE, USGS_BASE } from '../lib/config';
import { formatMag } from '../lib/format';
import { helicorderRows } from '../lib/helicorder';
import { quakeHref } from '../lib/quakeSlug';

const HOUR = 3_600_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 19);

interface Result {
  station: SeismicStation;
  trace: MseedTrace;
  endMs: number;
  quakes: (EarthquakeEvent & { arriveMs: number | null; km: number })[];
}

async function load(lat: number, lon: number, signal: AbortSignal): Promise<Result | null> {
  const endMs = Math.floor((Date.now() - 2 * 60_000) / 60_000) * 60_000;
  const startMs = endMs - HOUR;
  let txt: string;
  try {
    const r = await fetch(
      `${IRIS_BASE}/fdsnws/station/1/query?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&maxradius=15&channel=LHZ&level=channel&format=text&endafter=${iso(endMs)}`,
      { signal },
    );
    if (r.status === 204) return null;
    if (!r.ok) throw new ProviderError('http', `The EarthScope station list responded with an error (HTTP ${r.status}).`, r.status);
    txt = await r.text();
  } catch (e) {
    if (e instanceof ProviderError || (e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the EarthScope seismic data service.');
  }
  const stations = parseStationText(txt, lat, lon).slice(0, 6);
  let found: { station: SeismicStation; trace: MseedTrace } | null = null;
  // Not every station streams in real time; try the nearest few until one has the last hour.
  for (const s of stations) {
    const r = await fetch(
      `${IRIS_BASE}/fdsnws/dataselect/1/query?net=${s.net}&sta=${s.sta}&loc=${s.loc || '--'}&cha=LHZ&starttime=${iso(startMs)}&endtime=${iso(endMs)}`,
      { signal },
    ).catch(() => null);
    if (!r || r.status !== 200) continue;
    const trace = mergeMseed(parseMseed(await r.arrayBuffer()));
    if (trace && trace.values.length > 1800) {
      found = { station: s, trace };
      break;
    }
  }
  if (!found) return null;
  const quakes = await quakesAt(found.station, found.trace.startMs, endMs, 4.5, signal);
  return { ...found, endMs, quakes };
}

/** Quakes whose first (P) waves should reach the station between fromMs and toMs: big ones anywhere, small ones nearby. */
async function quakesAt(st: SeismicStation, fromMs: number, toMs: number, worldMin: number, signal: AbortSignal): Promise<Result['quakes']> {
  const days = (Date.now() - fromMs) / 86_400_000 + 1 / 24;
  const span = (toMs - fromMs) / HOUR;
  const feed = await fetchUsgsNearby(
    { lat: st.lat, lon: st.lon, radiusKm: 20001, days, minMagnitude: worldMin, limit: Math.max(20, Math.ceil(span * 4)) },
    { baseUrl: USGS_BASE, signal },
  ).catch(() => null);
  const nearFeed = await fetchUsgsNearby(
    { lat: st.lat, lon: st.lon, radiusKm: 500, days, minMagnitude: 2, limit: Math.max(20, Math.ceil(span * 4)) },
    { baseUrl: USGS_BASE, signal },
  ).catch(() => null);
  const all = new Map<string, EarthquakeEvent>();
  for (const e of [...(feed?.events ?? []), ...(nearFeed?.events ?? [])]) all.set(e.id, e);
  return [...all.values()]
    .map((e) => {
      const km = haversineKm(st.lat, st.lon, e.location.lat, e.location.lon);
      const min = pArrivalMinutes(km / 111.19);
      return { ...e, km, arriveMs: min === null ? null : Date.parse(e.occurredAt) + min * 60_000 };
    })
    .filter((e) => e.arriveMs !== null && e.arriveMs >= fromMs && e.arriveMs <= toMs)
    .sort((a, b) => a.arriveMs! - b.arriveMs!);
}

interface DayResult {
  trace: MseedTrace;
  fromMs: number;
  endMs: number;
  quakes: Result['quakes'];
}

/** The same station's last 24 hours, for the helicorder. */
async function loadDay(st: SeismicStation, signal: AbortSignal): Promise<DayResult | null> {
  const endMs = Math.floor((Date.now() - 2 * 60_000) / 60_000) * 60_000;
  const fromMs = endMs - 24 * HOUR;
  let r: Response;
  try {
    r = await fetch(
      `${IRIS_BASE}/fdsnws/dataselect/1/query?net=${st.net}&sta=${st.sta}&loc=${st.loc || '--'}&cha=LHZ&starttime=${iso(fromMs)}&endtime=${iso(endMs)}`,
      { signal },
    );
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the EarthScope seismic data service.');
  }
  if (r.status === 204) return null;
  if (!r.ok) throw new ProviderError('http', `The EarthScope data service responded with an error (HTTP ${r.status}).`, r.status);
  const trace = mergeMseed(parseMseed(await r.arrayBuffer()));
  if (!trace) return null;
  const quakes = await quakesAt(st, fromMs, endMs, 5, signal);
  return { trace, fromMs, endMs, quakes };
}

function Helicorder({ d, time, label }: { d: DayResult; time: (ms: number) => string; label: string }) {
  const W = 1000, ROW = 30, LEFT = 74;
  const rows = useMemo(() => helicorderRows(demean(d.trace.values), d.trace.startMs, d.trace.sampleRate, d.fromMs, d.endMs, HOUR, 600), [d]);
  const H = rows.length * ROW + 10;
  const plotW = W - LEFT;
  return (
    <figure className="mt-6">
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[40rem] rounded bg-surface" role="img" aria-label={label}>
          {rows.map((row, ri) => {
            const yMid = 5 + ri * ROW + ROW / 2;
            let path = '';
            let pen = false;
            row.lo.forEach((lo, b) => {
              const hi = row.hi[b]!;
              if (Number.isNaN(lo)) {
                pen = false;
                return;
              }
              const x = (LEFT + ((b + 0.5) / row.lo.length) * plotW).toFixed(1);
              // Each row may swing over its neighbours by half a row, as on a paper drum.
              const y1 = (yMid - hi * ROW).toFixed(1), y2 = (yMid - lo * ROW).toFixed(1);
              path += `${pen ? 'L' : 'M'}${x},${y1}L${x},${y2}`;
              pen = true;
            });
            return (
              <g key={row.startMs}>
                <text x={LEFT - 8} y={yMid + 4} textAnchor="end" className="fill-muted text-[12px]">
                  {time(row.startMs)}
                </text>
                <path d={path} fill="none" stroke={ri % 2 ? 'currentColor' : '#2563eb'} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
          {d.quakes.map((q) => {
            const ri = Math.floor((q.arriveMs! - d.fromMs) / HOUR);
            if (ri < 0 || ri >= rows.length) return null;
            const x = LEFT + (((q.arriveMs! - d.fromMs) % HOUR) / HOUR) * plotW;
            const y = 5 + ri * ROW;
            return <line key={q.id} x1={x} x2={x} y1={y} y2={y + ROW} stroke="#d7301f" strokeWidth="2.5" />;
          })}
        </svg>
      </div>
      <figcaption className="mt-2 text-sm text-muted">
        Each line is one hour, oldest at the top, read left to right like a page; every line shares the same scale, so a stormy or busy hour stands out. Red ticks mark
        when the first waves of each magnitude 5+ quake anywhere, or magnitude 2+ within about 300 miles, should arrive. Gaps are minutes the station did not send.
      </figcaption>
    </figure>
  );
}

function Trace({ r }: { r: Result }) {
  const W = 1000, H = 220;
  const { path, ticks } = useMemo(() => {
    const v = demean(r.trace.values);
    // Scale to the 99.9th percentile so one glitch spike does not flatten the hour; taller motion is clipped at the edge.
    const mags = Array.from(v).filter((x) => !Number.isNaN(x)).map(Math.abs).sort((x, y) => x - y);
    const peak = (mags[Math.floor(mags.length * 0.999)] ?? 0) * 1.15 || 1;
    const clip = (x: number) => Math.max(-1, Math.min(1, x / peak));
    const n = v.length;
    const step = Math.max(1, Math.floor(n / 1500));
    let d = '';
    let pen = false;
    for (let i = 0; i < n; i += step) {
      // Plot the min and max of each bucket so short bursts are not lost.
      let lo = Infinity, hi = -Infinity;
      for (let j = i; j < Math.min(n, i + step); j++) { const y = v[j]!; if (!Number.isNaN(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } }
      const x = ((i / n) * W).toFixed(1);
      if (lo === Infinity) { pen = false; continue; }
      const y1 = (H / 2 - clip(hi) * (H / 2 - 6)).toFixed(1), y2 = (H / 2 - clip(lo) * (H / 2 - 6)).toFixed(1);
      d += `${pen ? 'L' : 'M'}${x},${y1}L${x},${y2}`;
      pen = true;
    }
    const t: { x: number; label: string }[] = [];
    for (let m = 0; m <= 60; m += 10) t.push({ x: (m / 60) * W, label: m === 60 ? 'now' : `${60 - m} min ago` });
    return { path: d, ticks: t };
  }, [r]);
  const xOf = (ms: number) => ((ms - r.trace.startMs) / (r.endMs - r.trace.startMs)) * W;
  return (
    <figure className="mt-6">
      <svg viewBox={`0 0 ${W} ${H + 28}`} className="w-full rounded bg-surface" role="img" aria-label={`Ground motion recorded at ${r.station.net}.${r.station.sta} over the last hour.`}>
        <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="stroke-border" strokeWidth="1" />
        {r.quakes.map((q) => (
          <line key={q.id} x1={xOf(q.arriveMs!)} x2={xOf(q.arriveMs!)} y1="0" y2={H} stroke="#d7301f" strokeDasharray="4 4" strokeWidth="1.5" />
        ))}
        <path d={path} fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {ticks.map((t) => (
          <text key={t.label} x={Math.min(W - 30, Math.max(30, t.x))} y={H + 20} textAnchor="middle" className="fill-muted text-[13px]">
            {t.label}
          </text>
        ))}
      </svg>
      <figcaption className="mt-2 text-sm text-muted">
        Up-and-down ground motion, one reading a second, scaled to fit the hour, with rare spikes clipped at the edge. {r.quakes.length > 0 && 'Red dashed lines mark when each earthquake’s first waves should arrive.'}
      </figcaption>
    </figure>
  );
}

export default function SeismographPage() {
  usePageTitle('Live seismograph near me');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback((s: AbortSignal) => load(place.lat, place.lon, s), [place.lat, place.lon]),
    5 * 60_000,
    'seismograph',
    `${place.lat},${place.lon}`,
  );
  const r = q.data;
  const time = (ms: number) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined }).format(new Date(ms));
  const [view, setView] = useState<'hour' | 'day'>('hour');
  const dayKey = view === 'day' && r ? `${r.station.net}.${r.station.sta}.${r.station.loc}` : '';
  const day = usePolled(
    useCallback(
      (s: AbortSignal) => (view === 'day' && r ? loadDay(r.station, s) : Promise.resolve(null)),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [dayKey],
    ),
    15 * 60_000,
    'the last 24 hours of ground motion',
    dayKey,
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Live seismograph' }]}
        title="Live seismograph near me"
        lede="The last hour of ground motion at the nearest seismic station that streams in real time, straight from the EarthScope archive, with any earthquake whose waves should show up marked on the trace."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !r && <LoadingBlock label="Finding the nearest live seismometer…" />}
      {q.error && !r && <ErrorState title="The seismograph is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && r === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">
          No station within about 1,000 miles of {place.name} has sent its last hour of data yet. Try a nearby city, or check back in a few minutes.
        </p>
      )}

      {r && (
        <section aria-labelledby="trace-heading" className="mt-8">
          <h2 id="trace-heading" className="text-2xl">
            Station {r.station.net}.{r.station.sta}, {Math.round(r.station.km * 0.621371)} miles from {place.name}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {view === 'day' && day.data ? `${time(day.data.fromMs)} yesterday to ${time(day.data.endMs)} today` : `${time(r.trace.startMs)} to ${time(r.endMs)}`}, vertical broadband sensor.{' '}
            <a href={`https://ds.iris.edu/mda/${r.station.net}/${r.station.sta}/`} rel="noopener">
              About this station
            </a>
          </p>
          <div role="group" aria-label="How much to show" className="mt-4 flex flex-wrap gap-2">
            {(
              [
                ['hour', 'Last hour'],
                ['day', 'Last 24 hours'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={view === k}
                onClick={() => setView(k)}
                className={`rounded-full border px-4 py-1.5 text-sm ${view === k ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {view === 'hour' && <Trace r={r} />}
          {view === 'day' && (
            <div aria-live="polite">
              {day.loading && !day.data && <LoadingBlock label="Loading 24 hours from the station…" />}
              {day.error && !day.data && <ErrorState title="The last 24 hours are unavailable" message={day.error.message} onRetry={day.refresh} />}
              {!day.loading && !day.error && day.data === null && <p className="mt-6 max-w-prose">This station has not sent the last 24 hours yet. The last hour is still above.</p>}
              {day.data && (
                <>
                  <Helicorder
                    d={day.data}
                    time={time}
                    label={`Ground motion at ${r.station.net}.${r.station.sta} over the last 24 hours, one line per hour, with ${day.data.quakes.length} expected earthquake arrivals marked.`}
                  />
                  <h3 className="mt-8 text-xl">Earthquakes in these 24 hours</h3>
                  {day.data.quakes.length === 0 ? (
                    <p className="mt-2 max-w-prose">No magnitude 5 or bigger anywhere, and nothing 2 or bigger within about 300 miles, should have reached this station today.</p>
                  ) : (
                    <ul className="mt-2 list-none p-0">
                      {day.data.quakes.map((e) => (
                        <li key={e.id} className="border-t border-border py-3">
                          <Link to={quakeHref(e)}>
                            M {formatMag(e.ext.magnitude)} {e.place ?? ''}
                          </Link>
                          <span className="block text-sm text-muted">
                            {Math.round(e.km * 0.621371).toLocaleString()} miles away; first waves due about {time(e.arriveMs!)}.
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}
          {view === 'hour' && <h3 className="mt-8 text-xl">Earthquakes in this hour</h3>}
          {view === 'hour' && r.quakes.length === 0 && (
            <p className="mt-2 max-w-prose">
              No magnitude 4.5 or bigger anywhere, and nothing 2 or bigger within about 300 miles, should have reached this station in the hour. The wiggles are the usual
              background: ocean waves pounding coasts, wind, traffic and the station itself.
            </p>
          )}
          {view === 'hour' && r.quakes.length > 0 && (
            <ul className="mt-2 list-none p-0">
              {r.quakes.map((e) => (
                <li key={e.id} className="border-t border-border py-3">
                  <Link to={quakeHref(e)}>
                    M {formatMag(e.ext.magnitude)} {e.place ?? ''}
                  </Link>
                  <span className="block text-sm text-muted">
                    {Math.round(e.km * 0.621371).toLocaleString()} miles away; struck at {time(Date.parse(e.occurredAt))}, first waves due about {time(e.arriveMs!)}.
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How to read it</h2>
        <p className="mt-3">
          A seismometer measures how fast the ground moves up and down. A quiet trace is a fuzzy line. A big earthquake far away shows up as a burst that starts sharp and
          grows: first the fast P waves, then the stronger S waves, then long rolling surface waves that can last half an hour. The first waves from a quake a quarter of the
          way around the world arrive about 13 minutes later; from the far side, through the core, about 20 minutes, with the surface waves an hour or more behind.
        </p>
        <p className="mt-3">
          The scale changes each hour to fit the biggest motion, so a calm hour and a stormy hour can look alike. Storms at sea, nearby trucks and even the wind make
          the line busier.
        </p>
        <p className="mt-3">
          See every recent quake on the <Link to="/earthquakes">earthquake map</Link>, or compare their size with the <Link to="/earthquake-size-comparer">earthquake size comparer</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: EarthScope Consortium (IRIS) FDSN web services; earthquakes from the USGS. Arrival times are rough, from standard travel-time tables. Not an alert service.
        </p>
      </section>
    </div>
  );
}
