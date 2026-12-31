import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { flowPath, outletName, riversAlong } from '../lib/batch6';
import { NLDI_BASE } from '../lib/config';
import { daysWords, riverLegs } from '../lib/rainPath';

const mi = (km: number) => Math.round(km * 0.621371).toLocaleString('en-US');

async function get(url: string, signal: AbortSignal): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the USGS river network service.');
  }
  if (r.status === 404) return null;
  if (!r.ok) throw new ProviderError('http', `The USGS river network service responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

async function loadPath(lat: number, lon: number, signal: AbortSignal) {
  const start = (await get(`${NLDI_BASE}/linked-data/comid/position?coords=${encodeURIComponent(`POINT(${lon.toFixed(5)} ${lat.toFixed(5)})`)}`, signal)) as { features?: { properties?: { identifier?: string } }[] } | null;
  const comid = start?.features?.[0]?.properties?.identifier;
  if (!comid || !/^\d+$/.test(comid)) return null;
  const [lines, sites] = await Promise.all([
    get(`${NLDI_BASE}/linked-data/comid/${comid}/navigation/DM/flowlines?distance=9999`, signal),
    get(`${NLDI_BASE}/linked-data/comid/${comid}/navigation/DM/nwissite?distance=9999`, signal).catch(() => null),
  ]);
  const path = flowPath(lines);
  if (path.points.length < 2) return null;
  return { ...path, rivers: riversAlong(sites, path.points), legs: riverLegs(sites, path.points), outlet: outletName(path.points[path.points.length - 1]) };
}

function PathMap({ points }: { points: [number, number][] }) {
  const step = Math.max(1, Math.floor(points.length / 600));
  const pts = points.filter((_, i) => i % step === 0 || i === points.length - 1);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const midLat = ((y0 + y1) / 2) * (Math.PI / 180);
  const w = Math.max(0.01, (x1 - x0) * Math.cos(midLat)), h = Math.max(0.01, y1 - y0);
  const S = 460 / Math.max(w, h);
  const X = (lon: number) => 20 + (lon - x0) * Math.cos(midLat) * S, Y = (lat: number) => 20 + (y1 - lat) * S;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
  const first = pts[0]!, last = pts[pts.length - 1]!;
  return (
    <svg viewBox={`0 0 ${w * S + 40} ${h * S + 40}`} className="max-h-[28rem] w-full max-w-xl rounded-2xl bg-surface" role="img" aria-label="The path your rain takes downstream, from your location (green dot) to its outlet (blue dot).">
      <path d={d} fill="none" stroke="#1f6fb2" strokeWidth="3" strokeLinejoin="round" />
      <circle cx={X(first[0])} cy={Y(first[1])} r="7" fill="#2e9d4f" />
      <circle cx={X(last[0])} cy={Y(last[1])} r="7" fill="#1f6fb2" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

export default function WhereRainGoesPage() {
  usePageTitle('Where does my rain go? Trace your water to the sea');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadPath(place.lat, place.lon, s), [place.lat, place.lon]), 24 * 3_600_000, 'river network', `${place.lat},${place.lon}`);
  const d = q.data;
  const miles = d ? Math.round(d.km * 0.621371) : 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'River levels', to: '/river-levels' }, { label: 'Where your rain goes' }]}
        title="Where does my rain go?"
        lede="Follow a raindrop that lands where you are: down the nearest stream, into bigger rivers and on to the sea, traced along the US river network by the USGS."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Tracing the river network…" />}
      {q.error && !q.data && <ErrorState title="The river network is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && d === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">This works for places in the United States, where the USGS maps every stream. There is no river network data for {place.name}.</p>
      )}

      {d && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              Your rain travels about {miles.toLocaleString('en-US')} miles to {d.outlet}
            </h2>
            {d.rivers.length > 0 && (
              <p className="mt-3 text-lg">
                Via {d.rivers.length > 1 ? `${d.rivers.slice(0, -1).join(', ')} and ${d.rivers[d.rivers.length - 1]}` : `the ${d.rivers[0]}`}.
              </p>
            )}
            <p className="mt-2 text-sm text-muted">At a typical river speed of 2 to 3 miles an hour, that trip takes roughly {Math.max(1, Math.round(miles / 2.5 / 24))} days, longer through lakes and dams.</p>
          </section>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <PathMap points={d.points} />
            <section aria-labelledby="legs-heading">
              <h2 id="legs-heading" className="text-2xl">
                Along the way
              </h2>
              <ol className="mt-3 list-none p-0">
                <li className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-t border-border py-2">
                  <span className="tabular-nums text-muted">Mile 0</span>
                  <span>
                    <span className="font-medium">Starts near {place.name}</span>
                    <span className="block text-sm text-muted">in the nearest mapped stream</span>
                  </span>
                </li>
                {d.legs.map((l) => (
                  <li key={l.name} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-t border-border py-2">
                    <span className="tabular-nums text-muted">Mile {mi(l.km)}</span>
                    <span>
                      <span className="font-medium">{l.name}</span>
                      <span className="block text-sm text-muted">first gauge on it, {daysWords(l.km)} from you</span>
                    </span>
                  </li>
                ))}
                <li className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-t border-border py-2">
                  <span className="tabular-nums text-muted">Mile {mi(d.km)}</span>
                  <span>
                    <span className="font-medium">Reaches {d.outlet}</span>
                    <span className="block text-sm text-muted">{daysWords(d.km)} from you</span>
                  </span>
                </li>
              </ol>
              <p className="mt-2 text-sm text-muted">Miles along the river from where your rain first reaches a stream. Times assume 2.5 miles an hour without stops in lakes or reservoirs.</p>
            </section>
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Your watershed</h2>
        <p className="mt-3">
          Everyone lives in a watershed: the land that drains to the same stream. Rain that runs off your roof and street, along with whatever it picks up (fertilizer,
          oil, litter), ends up in that stream and every river below it. In cities much of it goes through storm drains first, often straight to the nearest creek.
        </p>
        <p className="mt-3">
          The path starts at the nearest mapped stream, so for a hilltop or a spot right on a divide the real first steps may differ. See today’s levels on{' '}
          <Link to="/river-levels">river levels</Link> and how much rain has fallen on <Link to="/rainfall-totals">rainfall totals</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: USGS Network-Linked Data Index on the NHDPlus river network. River names come from USGS gauges along the way, so small creeks may not be named.</p>
      </section>
    </div>
  );
}
