import { lazy, Suspense, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseUsgsFeed, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import type { ShapeFeature } from '../components/ShapesMap';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { ALERT_WORDS, volcanoStatus, YELLOWSTONE_BOX, type VolcanoStatus } from '../lib/batch13';
import { HANS_BASE, USGS_BASE } from '../lib/config';
import { formatMag, formatRelative } from '../lib/format';

const ShapesMap = lazy(() => import('../components/ShapesMap'));
const COLOR: Record<string, string> = { GREEN: '#1e7b3a', YELLOW: '#b8860b', ORANGE: '#d2691e', RED: '#c0271a' };

async function load(signal: AbortSignal): Promise<{ status: VolcanoStatus | null; quakes: EarthquakeEvent[] }> {
  const start = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 19);
  const qs = new URLSearchParams({ format: 'geojson', starttime: start, orderby: 'time', limit: '2000', ...Object.fromEntries(Object.entries(YELLOWSTONE_BOX).map(([k, v]) => [k, String(v)])) });
  const url = `${USGS_BASE}/fdsnws/event/1/query?${qs.toString()}`;
  const [vr, qr] = await Promise.all([
    fetch(`${HANS_BASE}/volcano/getMonitoredVolcanoes`, { signal }).then((r) => (r.ok ? r.json() : null)).catch((e: unknown) => { if (signal.aborted) throw e; return null; }),
    fetch(url, { signal }),
  ]);
  if (!qr.ok) throw new Error(`The USGS earthquake catalogue did not answer (HTTP ${qr.status}).`);
  const quakes = parseUsgsFeed(await qr.json(), { fetchedAt: new Date().toISOString(), sourceUrl: url }).events;
  return { status: volcanoStatus(vr, '325010'), quakes };
}

function dot(lat: number, lon: number, mag: number): [number, number][] {
  const r = 0.006 + Math.max(0, mag) * 0.006;
  return Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [lon + (r / Math.cos((lat * Math.PI) / 180)) * Math.sin(a), lat + r * Math.cos(a)] as [number, number]; });
}

export default function YellowstonePage() {
  usePageTitle('Yellowstone volcano today: alert level and earthquakes');
  const nowMs = useNow(60_000);
  const q = usePolled(useCallback((s: AbortSignal) => load(s), []), 10 * 60_000, 'Yellowstone data');
  const quakes = q.data?.quakes ?? [];
  const status = q.data?.status ?? null;
  const week = quakes.filter((e) => nowMs - new Date(e.occurredAt).getTime() < 7 * 86_400_000);
  const biggest = useMemo(() => [...quakes].sort((a, b) => (b.ext.magnitude ?? -9) - (a.ext.magnitude ?? -9))[0], [quakes]);
  const areas = useMemo<ShapeFeature[]>(() => quakes.map((e) => ({ type: 'Feature', properties: { fill: (e.ext.magnitude ?? 0) >= 2.5 ? '#c0271a' : '#e07b28' }, geometry: { type: 'Polygon', coordinates: [dot(e.location.lat, e.location.lon, e.ext.magnitude ?? 0)] } })), [quakes]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Volcanoes', to: '/volcanoes' }, { label: 'Yellowstone' }]}
        title="Yellowstone today"
        lede="The official alert level for the Yellowstone volcano, every earthquake under the park in the last 30 days, and what Old Faithful is doing, from the US Geological Survey and the National Park Service."
      />
      {q.loading && !q.data && <LoadingBlock label="Checking Yellowstone…" />}
      {q.error && !q.data && <ErrorState title="Yellowstone data is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: status ? COLOR[status.color] ?? '#8a8f9c' : '#8a8f9c' }}>
            <h2 id="sum-heading" className="text-2xl">
              {status ? `Alert level: ${status.alertLevel.toLowerCase()}, aviation code ${status.color.toLowerCase()}` : 'Alert level not available right now'}
            </h2>
            <p className="mt-2">
              {status ? `${ALERT_WORDS[status.alertLevel] ?? ''} ` : 'The USGS notice service did not answer; check the Yellowstone Volcano Observatory directly. '}
              {quakes.length.toLocaleString('en-US')} earthquakes in the last 30 days ({week.length} in the last week)
              {biggest && biggest.ext.magnitude !== null ? `, the largest magnitude ${formatMag(biggest.ext.magnitude)} ${formatRelative(biggest.occurredAt, nowMs)}` : ''}. Yellowstone usually has 1,500 to 2,500 a year.
            </p>
            {status?.sent && <p className="mt-1 text-sm text-muted">Level last set {status.sent.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} by the Yellowstone Volcano Observatory.</p>}
          </section>

          <div className="mt-8">
            <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
              <ShapesMap areas={areas} fillOpacity={0.75} edgeOpacity={0} center={[-110.6, 44.6]} zoom={8} ariaLabel={`Map of ${quakes.length} earthquakes in Yellowstone in the last 30 days`} className="h-[26rem]" />
            </Suspense>
            <p className="mt-2 text-sm text-muted">Bigger dots are stronger; red ones magnitude 2.5 or more.</p>
          </div>

          {quakes.length > 0 && (
            <section aria-labelledby="recent-heading" className="mt-10">
              <h2 id="recent-heading" className="text-2xl">Latest earthquakes</h2>
              <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5">
                {quakes.slice(0, 12).map((e) => (
                  <li key={e.id}>
                    <Link to={`/earthquakes/${e.id}`}>Magnitude {e.ext.magnitude !== null ? formatMag(e.ext.magnitude) : '?'}</Link>, {e.place ?? 'Yellowstone'}, {formatRelative(e.occurredAt, nowMs)}
                    {e.location.depthKm !== null ? `, ${e.location.depthKm.toFixed(0)} km deep` : ''}.
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Old Faithful and the geysers</h2>
        <p className="mt-3">
          Old Faithful erupts roughly every 60 to 110 minutes, most often about 90 minutes apart, for one and a half to five minutes. Park rangers predict
          each eruption from the length of the one before; longer eruptions are followed by longer waits. Five other big geysers are predicted too.
          Times are posted at the Old Faithful Visitor Education Center and in the National Park Service app, and on the park’s{' '}
          <a href="https://www.nps.gov/yell/planyourvisit/geyser-activity.htm" rel="noopener">geyser activity page</a>.
        </p>
        <h2 className="mt-8 text-2xl">Is Yellowstone about to erupt?</h2>
        <p className="mt-3">
          No sign of it. Yellowstone’s last huge, caldera-forming eruption was about 631,000 years ago and its last lava flow about 70,000 years ago. The
          USGS puts the chance of another huge eruption in any year at about 1 in 730,000. Earthquake swarms, small ground rising and falling, and steam
          explosions in geyser basins are all normal there. The most likely hazards are hydrothermal explosions and large earthquakes, not a supereruption.
        </p>
        <p className="mt-3">See every monitored US volcano on the <Link to="/volcanoes">volcanoes page</Link> and how eruption sizes compare on the <Link to="/volcano-vei">volcano explosivity scale</Link>.</p>
        <p className="mt-4 text-sm text-muted">Data: USGS Yellowstone Volcano Observatory and Volcano Hazards Program notices; earthquakes from the USGS ComCat catalogue (University of Utah Seismograph Stations network). Geyser facts: National Park Service.</p>
      </section>
    </div>
  );
}
