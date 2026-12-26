import { lazy, Suspense, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseSnowIdentify, snowWords } from '../lib/batch13';
import { NOAA_MAPS_BASE } from '../lib/config';

const RasterMap = lazy(() => import('../components/RasterMap'));
const SVC = `${NOAA_MAPS_BASE}/raster/rest/services/snow/NOHRSC_Snow_Analysis/MapServer`;
const tiles = (layer: number) => `${SVC}/export?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=256,256&format=png32&transparent=true&layers=show:${layer}&f=image`;

async function load(lat: number, lon: number, signal: AbortSignal) {
  const p = new URLSearchParams({
    geometry: `${lon},${lat}`, geometryType: 'esriGeometryPoint', sr: '4326', layers: 'all:0,4', tolerance: '1',
    mapExtent: `${lon - 1},${lat - 1},${lon + 1},${lat + 1}`, imageDisplay: '400,400,96', returnGeometry: 'false', f: 'json',
  });
  const r = await fetch(`${SVC}/identify?${p.toString()}`, { signal });
  if (!r.ok) throw new Error(`NOAA’s snow analysis did not answer (HTTP ${r.status}).`);
  return parseSnowIdentify(await r.json());
}

const inches = (m: number) => m * 39.37;

export default function SnowDepthPage() {
  usePageTitle('Snow depth near me: how much snow is on the ground');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const inUs = place.lat > 24 && place.lat < 50 && place.lon > -125 && place.lon < -66;
  const q = usePolled(useCallback((s: AbortSignal) => load(place.lat, place.lon, s), [place.lat, place.lon]), 3 * 3_600_000, 'snow analysis', `${place.lat},${place.lon}`);
  const d = q.data;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Snow depth' }]}
        title="How much snow is on the ground?"
        lede="Snow depth and the water it holds, anywhere in the lower 48 states, from NOAA’s daily national snow analysis, which blends satellites, weather stations and a snow model."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!inUs && <p className="mt-6 max-w-prose rounded-xl border border-border bg-surface px-5 py-4">NOAA’s snow analysis covers the lower 48 states only. Pick a place there to see its snow depth.</p>}
      {inUs && q.loading && !d && <LoadingBlock label="Checking the snow analysis…" />}
      {inUs && q.error && !d && <ErrorState title="Snow data is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {inUs && d && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">
            {snowWords(d.depthM)}{d.depthM !== null && inches(d.depthM) >= 0.5 ? `: about ${inches(d.depthM) < 10 ? inches(d.depthM).toFixed(1) : Math.round(inches(d.depthM))} inches (${Math.round(d.depthM * 100)} cm)` : ''} near {place.name}
          </h2>
          {d.sweM !== null && d.sweM > 0.001 && (
            <p className="mt-2">It holds about {(inches(d.sweM)).toFixed(1)} inches ({Math.round(d.sweM * 1000)} mm) of water if it all melted, the figure that matters for spring runoff and roof loads.</p>
          )}
          <p className="mt-1 text-sm text-muted">
            NOAA’s analysis{d.valid ? ` for ${d.valid.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}` : ''}, on a 1 km grid; local drifts and shaded spots can differ a lot.
          </p>
        </section>
      )}

      <div className="mt-8">
        <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
          <RasterMap layers={[{ id: 'depth', tiles: [tiles(0)], attribution: 'NOAA NOHRSC' }]} visible="depth" opacity={0.8} center={inUs ? [place.lon, place.lat] : [-98, 39]} zoom={inUs ? 6 : 3} marker={inUs ? [place.lon, place.lat] : null} ariaLabel="Map of snow depth across the lower 48 states" />
        </Suspense>
        <p className="mt-2 text-sm text-muted">Snow depth from NOAA’s analysis: deeper snow in darker colours.</p>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About the snow analysis</h2>
        <p className="mt-3">
          Every day NOAA’s National Operational Hydrologic Remote Sensing Center combines satellite views of snow cover, reports from weather stations and
          volunteers, and airborne surveys with a model of how snow builds up and melts. The result, called SNODAS, is used to forecast spring floods and
          water supply. Ten inches of fresh snow usually holds about an inch of water, but wet spring snow can hold three times that.
        </p>
        <p className="mt-3">See this winter’s storm totals on the <Link to="/snowfall-totals">snowfall totals</Link> page and avalanche danger on the <Link to="/avalanche">avalanche page</Link>.</p>
        <p className="mt-4 text-sm text-muted">Data: NOAA National Weather Service, National Operational Hydrologic Remote Sensing Center (NOHRSC), Snow Data Assimilation System (SNODAS), via NOAA’s map services.</p>
      </section>
    </div>
  );
}
